"use client";

import SectionWrapper from "@/components/sections/SectionWrapper";
import { Skeleton } from "@/components/ui/skeleton";
import { Info, Plus } from "lucide-react";
import { useEffect, useState } from "react";
import EditText from "@/components/shared/EditText";
import HeaderWithEditIcon from "@/components/shared/HeaderWithEditIcon";
import { updatePartOfPlan } from "@/lib/planClient";
import { Button } from "@/components/ui/button";

type AboutThePlaceProps = {
  content: string | undefined;
  isLoading: boolean;
  planId: string;
  allowEdit: boolean;
};

export default function AboutThePlace({
  content: initialContent,
  isLoading,
  planId,
  allowEdit,
}: AboutThePlaceProps) {
  const [content, setContent] = useState(initialContent ?? "");
  const [editMode, setEditMode] = useState(false);

  useEffect(() => {
    if (initialContent !== undefined) {
      setContent(initialContent);
    }
  }, [initialContent]);

  const handleToggleEditMode = () => {
    setEditMode(!editMode);
  };

  const updateAboutThePlaceContent = (updatedContent: string) => {
    updatePartOfPlan(planId, "abouttheplace", updatedContent.trim()).then(() => {
      setContent(updatedContent.trim());
      handleToggleEditMode();
    });
  };

  const hasContent = typeof content === "string" && content.trim().length > 0;

  return (
    <SectionWrapper id="abouttheplace">
      <HeaderWithEditIcon
        shouldShowEditIcon={!editMode && allowEdit}
        handleToggleEditMode={handleToggleEditMode}
        hasData={hasContent}
        icon={<Info className="mr-2 h-5 w-5 text-terracotta" />}
        title="About the Place"
        isLoading={isLoading}
      />
      <div className="ml-1 sm:ml-8 mt-2">
        {isLoading ? (
          <div className="space-y-2.5">
            <Skeleton className="w-full h-4 rounded" />
            <Skeleton className="w-5/6 h-4 rounded" />
            <Skeleton className="w-4/6 h-4 rounded" />
          </div>
        ) : editMode ? (
          <EditText
            content={content}
            toggleEditMode={handleToggleEditMode}
            updateContent={updateAboutThePlaceContent}
          />
        ) : hasContent ? (
          <div className="text-sm md:text-base leading-relaxed text-charcoal/90 dark:text-ivory/90 font-sans whitespace-pre-line space-y-3">
            {content.split("\n\n").map((para, index) => (
              <p key={index}>{para}</p>
            ))}
          </div>
        ) : (
          <div className="p-6 rounded-md border border-dashed border-sand dark:border-border text-center bg-card/50">
            <p className="text-sm text-muted-foreground mb-3 font-sans">
              No destination description added yet.
            </p>
            {allowEdit && (
              <Button
                variant="outline"
                size="sm"
                onClick={handleToggleEditMode}
                className="text-xs uppercase tracking-wider text-forest dark:text-ivory border-sand hover:bg-sand/30"
              >
                <Plus className="h-3.5 w-3.5 mr-1.5 text-terracotta" />
                Add Destination Profile
              </Button>
            )}
          </div>
        )}
      </div>
    </SectionWrapper>
  );
}
