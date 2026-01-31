import { CheckCircle, Clock, Settings } from "lucide-react";
import { Card, CardContent } from "@/components/ui/card";
import { Progress } from "@/components/ui/progress";

interface ProcessingStatusProps {
  isProcessing?: boolean;
  isComplete?: boolean;
}

export default function ProcessingStatus({ isProcessing = false, isComplete = false }: ProcessingStatusProps) {
  const getStepStatus = (stepId: string) => {
    if (isComplete) return "completed";
    if (!isProcessing) return "waiting";
    
    switch (stepId) {
      case "detection":
        return "completed";
      case "mapping":
        return isComplete ? "completed" : "processing";
      case "rendering":
        return isComplete ? "completed" : "waiting";
      default:
        return "waiting";
    }
  };

  const processingSteps = [
    { id: "detection", label: "Face Detection" },
    { id: "mapping", label: "Face Mapping" },
    { id: "rendering", label: "Image Rendering" },
  ];

  const progress = isComplete ? 100 : isProcessing ? 65 : 0;

  const getStepIcon = (status: string) => {
    switch (status) {
      case "completed":
        return <CheckCircle className="h-5 w-5 text-green-500" />;
      case "processing":
        return (
          <div className="animate-spin rounded-full h-5 w-5 border-b-2 border-primary"></div>
        );
      default:
        return <Clock className="h-5 w-5 text-gray-500" />;
    }
  };

  const getStepStatusText = (status: string) => {
    switch (status) {
      case "completed":
        return <span className="text-green-500">Complete</span>;
      case "processing":
        return <span className="text-primary">Processing...</span>;
      default:
        return <span className="text-gray-500">Waiting</span>;
    }
  };

  return (
    <Card className="glass-effect border-0">
      <CardContent className="p-6">
        <h3 className="text-xl font-semibold mb-6 flex items-center">
          <Settings className="h-5 w-5 mr-2 text-accent" />
          Processing Status
        </h3>
        
        <div className="space-y-4 mb-6">
          {processingSteps.map((step) => {
            const status = getStepStatus(step.id);
            return (
              <div
                key={step.id}
                className="flex items-center justify-between p-4 bg-gray-800 rounded-lg"
              >
                <div className="flex items-center">
                  {getStepIcon(status)}
                  <span className="ml-3">{step.label}</span>
                </div>
                {getStepStatusText(status)}
              </div>
            );
          })}
        </div>

        <div className="space-y-2">
          <div className="flex justify-between text-sm">
            <span>Overall Progress</span>
            <span>{progress}%</span>
          </div>
          <Progress value={progress} className="w-full" />
        </div>

        {isComplete && (
          <div className="mt-4 p-3 bg-green-500/20 rounded-lg text-center">
            <span className="text-green-400 font-medium">Processing complete! Your image is ready.</span>
          </div>
        )}
      </CardContent>
    </Card>
  );
}
