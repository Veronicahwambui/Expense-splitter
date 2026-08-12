from django.urls import path
from . import views

urlpatterns = [
    path('groups/', views.GroupListCreateView.as_view()),
    path('groups/<int:pk>/', views.GroupDetailView.as_view()),
    path('groups/<int:group_id>/members/', views.MemberCreateView.as_view()),
    path('groups/<int:group_id>/expenses/', views.ExpenseCreateView.as_view()),
    path('groups/<int:group_id>/balances/', views.group_balances),
    path('expenses/<int:pk>/', views.ExpenseDeleteView.as_view()),
    path('members/<int:pk>/', views.MemberDeleteView.as_view()),
    path('dashboard/', views.dashboard),
]
