from django.urls import path
from .views import AnalyzeTasksAPIView, SuggestTopTasksAPIView,CreateTaskAPIView,ListTasksAPIView

urlpatterns = [
    path('analyze/', AnalyzeTasksAPIView.as_view(), name='api-analyze-tasks'),
    path('suggest/', SuggestTopTasksAPIView.as_view(), name='api-suggest-tasks'),
    path('create/', CreateTaskAPIView.as_view()),
    path('list/', ListTasksAPIView.as_view()),   # 👈 NEW API

]
