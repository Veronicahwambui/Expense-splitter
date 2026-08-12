from rest_framework import serializers
from .models import Group, Member, Expense, ExpenseSplit


class MemberSerializer(serializers.ModelSerializer):
    class Meta:
        model = Member
        fields = ['id', 'name']


class ExpenseSplitSerializer(serializers.ModelSerializer):
    member_name = serializers.CharField(source='member.name', read_only=True)

    class Meta:
        model = ExpenseSplit
        fields = ['id', 'member', 'member_name', 'amount_owed']


class ExpenseSerializer(serializers.ModelSerializer):
    splits = ExpenseSplitSerializer(many=True, read_only=True)
    paid_by_name = serializers.CharField(source='paid_by.name', read_only=True)
    split_among = serializers.ListField(
        child=serializers.IntegerField(), write_only=True
    )

    class Meta:
        model = Expense
        fields = ['id', 'title', 'amount', 'paid_by', 'paid_by_name', 'date', 'splits', 'split_among']

    def create(self, validated_data):
        split_among = validated_data.pop('split_among')
        expense = Expense.objects.create(**validated_data)
        amount_each = expense.amount / len(split_among)
        for member_id in split_among:
            member = Member.objects.get(id=member_id)
            ExpenseSplit.objects.create(expense=expense, member=member, amount_owed=amount_each)
        return expense


class GroupSerializer(serializers.ModelSerializer):
    members = MemberSerializer(many=True, read_only=True)
    expenses = ExpenseSerializer(many=True, read_only=True)

    class Meta:
        model = Group
        fields = ['id', 'name', 'created_at', 'members', 'expenses']


class GroupListSerializer(serializers.ModelSerializer):
    member_count = serializers.IntegerField(source='members.count', read_only=True)
    expense_count = serializers.IntegerField(source='expenses.count', read_only=True)

    class Meta:
        model = Group
        fields = ['id', 'name', 'created_at', 'member_count', 'expense_count']
