from rest_framework import generics, status
from rest_framework.decorators import api_view
from rest_framework.response import Response
from collections import defaultdict
from django.db.models import Sum, Count
from .models import Group, Member, Expense, ExpenseSplit
from .serializers import GroupSerializer, GroupListSerializer, MemberSerializer, ExpenseSerializer


class GroupListCreateView(generics.ListCreateAPIView):
    queryset = Group.objects.all().order_by('-created_at')

    def get_serializer_class(self):
        if self.request.method == 'GET':
            return GroupListSerializer
        return GroupSerializer


class GroupDetailView(generics.RetrieveUpdateDestroyAPIView):
    queryset = Group.objects.all()
    serializer_class = GroupSerializer

    def update(self, request, *args, **kwargs):
        instance = self.get_object()
        name = request.data.get('name', '').strip()
        if not name:
            return Response({'error': 'Name is required'}, status=status.HTTP_400_BAD_REQUEST)
        instance.name = name
        instance.save()
        return Response(GroupSerializer(instance).data)


class MemberCreateView(generics.CreateAPIView):
    serializer_class = MemberSerializer

    def perform_create(self, serializer):
        group = Group.objects.get(pk=self.kwargs['group_id'])
        serializer.save(group=group)


class MemberDeleteView(generics.DestroyAPIView):
    queryset = Member.objects.all()


class ExpenseCreateView(generics.CreateAPIView):
    serializer_class = ExpenseSerializer

    def perform_create(self, serializer):
        group = Group.objects.get(pk=self.kwargs['group_id'])
        serializer.save(group=group)


class ExpenseDeleteView(generics.DestroyAPIView):
    queryset = Expense.objects.all()


@api_view(['GET'])
def group_balances(request, group_id):
    group = Group.objects.get(pk=group_id)
    members = group.members.all()
    expenses = group.expenses.prefetch_related('splits').all()

    balances = defaultdict(float)

    for expense in expenses:
        balances[expense.paid_by.id] += float(expense.amount)
        for split in expense.splits.all():
            balances[split.member.id] -= float(split.amount_owed)

    member_map = {m.id: m.name for m in members}

    balance_list = [
        {'member_id': mid, 'name': member_map[mid], 'balance': round(bal, 2)}
        for mid, bal in balances.items()
    ]

    settlements = compute_settlements([dict(b) for b in balance_list])

    return Response({'balances': balance_list, 'settlements': settlements})


@api_view(['GET'])
def dashboard(request):
    groups = Group.objects.prefetch_related('members', 'expenses__splits', 'expenses__paid_by').all()

    total_groups = groups.count()
    total_members = Member.objects.count()
    total_expenses = Expense.objects.count()
    total_amount = Expense.objects.aggregate(t=Sum('amount'))['t'] or 0

    recent_expenses = (
        Expense.objects
        .select_related('paid_by', 'group')
        .order_by('-id')[:8]
    )
    recent = [
        {
            'id': e.id,
            'title': e.title,
            'amount': float(e.amount),
            'paid_by_name': e.paid_by.name,
            'group_id': e.group.id,
            'group_name': e.group.name,
            'date': e.date,
        }
        for e in recent_expenses
    ]

    all_settlements = []
    for group in groups:
        members = list(group.members.all())
        if not members:
            continue
        expenses = group.expenses.prefetch_related('splits').all()
        balances = defaultdict(float)
        for expense in expenses:
            balances[expense.paid_by.id] += float(expense.amount)
            for split in expense.splits.all():
                balances[split.member.id] -= float(split.amount_owed)
        member_map = {m.id: m.name for m in members}
        balance_list = [
            {'member_id': mid, 'name': member_map[mid], 'balance': round(bal, 2)}
            for mid, bal in balances.items() if mid in member_map
        ]
        for s in compute_settlements([dict(b) for b in balance_list]):
            all_settlements.append({**s, 'group_name': group.name, 'group_id': group.id})

    groups_summary = [
        {
            'id': g.id,
            'name': g.name,
            'member_count': g.members.count(),
            'expense_count': g.expenses.count(),
            'total_amount': float(g.expenses.aggregate(t=Sum('amount'))['t'] or 0),
        }
        for g in groups
    ]

    return Response({
        'stats': {
            'total_groups': total_groups,
            'total_members': total_members,
            'total_expenses': total_expenses,
            'total_amount': round(float(total_amount), 2),
        },
        'recent_expenses': recent,
        'pending_settlements': all_settlements,
        'groups': groups_summary,
    })


def compute_settlements(balance_list):
    creditors = sorted([b for b in balance_list if b['balance'] > 0], key=lambda x: -x['balance'])
    debtors = sorted([b for b in balance_list if b['balance'] < 0], key=lambda x: x['balance'])

    settlements = []
    i, j = 0, 0

    while i < len(creditors) and j < len(debtors):
        creditor = creditors[i]
        debtor = debtors[j]
        amount = min(creditor['balance'], -debtor['balance'])
        amount = round(amount, 2)

        settlements.append({
            'from': debtor['name'],
            'to': creditor['name'],
            'amount': amount,
        })

        creditor['balance'] -= amount
        debtor['balance'] += amount

        if creditor['balance'] == 0:
            i += 1
        if debtor['balance'] == 0:
            j += 1

    return settlements
