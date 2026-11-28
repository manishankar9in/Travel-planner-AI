import { Button } from "@/components/ui/button";
import { PencilIcon, PlusIcon } from "lucide-react";
import { ReactNode } from "react";

type Props = {
  icon: ReactNode;
  shouldShowEditIcon: boolean;
  handleToggleEditMode: () => void;
  title: string;
  hasData: boolean;
  isLoading?: boolean;
};

const HeaderWithEditIcon = ({
  icon,
  shouldShowEditIcon,
  handleToggleEditMode,
  title,
  hasData,
  isLoading = false,
}: Props) => {
  return (
    <div className="mb-4 flex justify-between items-center pb-3 border-b border-sand dark:border-border/60">
      <h2 className="font-serif text-xl text-forest dark:text-ivory font-normal tracking-tight flex items-center">
        {icon}
        {title}
      </h2>
      {shouldShowEditIcon && !isLoading && (
        <Button
          variant="ghost"
          size="icon"
          className="h-8 w-8 rounded-md text-muted-foreground hover:text-forest dark:hover:text-terracotta hover:bg-sand/40 dark:hover:bg-card transition-colors"
          onClick={handleToggleEditMode}
          aria-label={hasData ? `Edit ${title}` : `Add ${title}`}
        >
          {!hasData ? (
            <PlusIcon className="h-4 w-4" />
          ) : (
            <PencilIcon className="h-4 w-4" />
          )}
        </Button>
      )}
    </div>
  );
};

export default HeaderWithEditIcon;
