from rest_framework.views import APIView
from rest_framework.response import Response
from rest_framework import status
from .serializers import AnalyzeTaskSerializer, TaskSerializer
from .models import Task
from .scoring import calculate_task_score

class ListTasksAPIView(APIView):
    def get(self, request):
        tasks = Task.objects.all().order_by('id')
        serializer = TaskSerializer(tasks, many=True)
        return Response(serializer.data, status=status.HTTP_200_OK)
    
class CreateTaskAPIView(APIView):
    def post(self, request):
        serializer = TaskSerializer(data=request.data)
        if serializer.is_valid():
            serializer.save()
            return Response(
                {"success": True, "message": "Task created successfully", "task": serializer.data},
                status=status.HTTP_201_CREATED
            )
        return Response(serializer.errors, status=status.HTTP_400_BAD_REQUEST)
    
class AnalyzeTasksAPIView(APIView):
    def post(self, request):
        tasks = request.data
        strategy = request.GET.get("strategy", "smart_balance")

        serializer = AnalyzeTaskSerializer(data=tasks, many=True)

        if not serializer.is_valid():
            return Response(serializer.errors, status=status.HTTP_400_BAD_REQUEST)

        validated_tasks = serializer.validated_data

        for task in validated_tasks:
            score = calculate_task_score(task)
            task["score"] = score

        sorted_tasks = sorted(validated_tasks, key=lambda x: x["score"], reverse=True)

        return Response(sorted_tasks, status=status.HTTP_200_OK)


class SuggestTopTasksAPIView(APIView):
    def get(self, request):
        strategy = request.GET.get("strategy", "smart_balance")

        tasks = Task.objects.all()
        serializer = TaskSerializer(tasks, many=True)
        task_list = serializer.data

        for task in task_list:
            score, explanation = calculate_task_score(task, strategy)
            task["score"] = score
            task["explanation"] = explanation

        top_tasks = sorted(task_list, key=lambda x: x["score"], reverse=True)[:3]

        return Response({
            "message": "Top recommended tasks based on smart analysis",
            "suggested_tasks": top_tasks
        }, status=status.HTTP_200_OK)
