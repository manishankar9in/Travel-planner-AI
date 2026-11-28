import { Alert, AlertDescription, AlertTitle } from "@/components/ui/alert";
import { Button } from "@/components/ui/button";
import { AlertCircle, Loader, RefreshCw } from "lucide-react";

type AlertForAIProps = {
  show: boolean;
  isTimedOut?: boolean;
  isRetrying?: boolean;
  onRetry?: () => void;
};

const AlertForAI = ({
  show,
  isTimedOut = false,
  isRetrying = false,
  onRetry,
}: AlertForAIProps) => {
  if (!show && !isTimedOut) return null;

  if (isTimedOut) {
    return (
      <Alert className="ring-1 ring-amber-300 bg-amber-50/50 dark:bg-amber-950/20 shadow-md flex flex-col md:flex-row md:items-center justify-between gap-4 p-4">
        <div className="flex items-start gap-3">
          <AlertCircle className="h-5 w-5 text-amber-600 dark:text-amber-400 mt-0.5 shrink-0" />
          <div>
            <AlertTitle className="font-semibold tracking-wide text-amber-800 dark:text-amber-300">
              AI Generation Notice
            </AlertTitle>
            <AlertDescription className="text-xs text-muted-foreground mt-1">
              AI generation took longer than usual or encountered an error. A base itinerary is displayed below, and you can retry generating or customize your plan manually.
            </AlertDescription>
          </div>
        </div>
        {onRetry && (
          <Button
            size="sm"
            variant="outline"
            onClick={onRetry}
            disabled={isRetrying}
            className="shrink-0 self-start md:self-auto gap-2 border-amber-400 text-amber-900 dark:text-amber-200 hover:bg-amber-100 dark:hover:bg-amber-900/40"
          >
            <RefreshCw className={`h-3.5 w-3.5 ${isRetrying ? "animate-spin" : ""}`} />
            {isRetrying ? "Retrying..." : "Retry AI Generation"}
          </Button>
        )}
      </Alert>
    );
  }

  return (
    <Alert className="ring-1 ring-yellow-100 shadow-md">
      <Loader className="h-4 w-4 animate-spin text-yellow-600" />
      <AlertTitle className="font-semibold tracking-wide text-yellow-700 dark:text-foreground">
        Travel Plan Insights Underway!
      </AlertTitle>
      <AlertDescription>
        Your personalized travel plan is being meticulously crafted by our advanced AI. This may
        take 1-3 minutes.
      </AlertDescription>
    </Alert>
  );
};

export default AlertForAI;
