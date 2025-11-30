from rest_framework import serializers
from .models import Task

class TaskSerializer(serializers.ModelSerializer):
    class Meta:
        model = Task
        fields = ['id', 'title', 'due_date', 'importance', 'estimated_hours', 'dependencies']


class AnalyzeTaskSerializer(serializers.Serializer):
    title = serializers.CharField()
    due_date = serializers.DateField()
    importance = serializers.IntegerField(default=5, min_value=1, max_value=10)
    estimated_hours = serializers.IntegerField(default=1, min_value=1)
    dependencies = serializers.ListField(child=serializers.IntegerField(), required=False)
