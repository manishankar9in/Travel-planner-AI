"use client";

import SectionWrapper from "@/components/sections/SectionWrapper";
import EditList from "@/components/shared/EditList";
import HeaderWithEditIcon from "@/components/shared/HeaderWithEditIcon";
import { Button } from "@/components/ui/button";
import { Skeleton } from "@/components/ui/skeleton";
import { Backpack, Plus } from "lucide-react";
import { useEffect, useState } from "react";
import { updatePartOfPlan } from "@/lib/planClient";

type PackingChecklistProps = {
  checklist: string[] | undefined;
  planId: string;
  isLoading: boolean;
  allowEdit: boolean;
};

export default function PackingChecklist({
  checklist: initialChecklist,
  isLoading,
  planId,
  allowEdit,
}: PackingChecklistProps) {
  const [checklist, setChecklist] = useState<string[]>(initialChecklist ?? []);
  const [editMode, setEditMode] = useState(false);
  const [checked, setChecked] = useState<Record<string, boolean>>({});

  useEffect(() => {
    if (initialChecklist !== undefined && Array.isArray(initialChecklist)) {
      setChecklist(initialChecklist);
    }
  }, [initialChecklist]);

  const handleToggleEditMode = () => {
    setEditMode(!editMode);
  };

  const toggleItem = (item: string) => {
    setChecked((prev) => ({ ...prev, [item]: !prev[item] }));
  };

  const updateChecklist = (updatedArray: string[]) => {
    updatePartOfPlan(planId, "packingchecklist", updatedArray).then(() => {
      setChecklist(updatedArray);
      handleToggleEditMode();
    });
  };

  const hasData = checklist && checklist.length > 0;
  const packedCount = hasData
    ? checklist.filter((item) => checked[item]).length
    : 0;

  return (
    <SectionWrapper id="packingchecklist">
      <HeaderWithEditIcon
        shouldShowEditIcon={!editMode && allowEdit}
        handleToggleEditMode={handleToggleEditMode}
        hasData={hasData}
        icon={<Backpack className="mr-2 h-5 w-5 text-terracotta" />}
        title="Packing Checklist"
        isLoading={isLoading}
      />

      <div className="ml-1 sm:ml-8 mt-2">
        {isLoading ? (
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            {Array.from({ length: 6 }).map((_, i) => (
              <Skeleton key={i} className="h-6 w-full rounded" />
            ))}
          </div>
        ) : editMode ? (
          <EditList
            arrayData={checklist}
            handleToggleEditMode={handleToggleEditMode}
            updateData={updateChecklist}
          />
        ) : hasData ? (
          <div>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-x-8 gap-y-2.5">
              {checklist.map((item) => (
                <label
                  key={item}
                  className="flex items-center gap-3 cursor-pointer group select-none py-1 px-1.5 rounded hover:bg-sand/20 dark:hover:bg-muted/40 transition-colors"
                >
                  <input
                    type="checkbox"
                    checked={!!checked[item]}
                    onChange={() => toggleItem(item)}
                    className="w-4 h-4 rounded border-charcoal/30 dark:border-ivory/30 accent-forest cursor-pointer shrink-0 transition-all"
                    aria-label={`Pack: ${item}`}
                  />
                  <span
                    className={`text-sm leading-snug transition-all duration-200 ${
                      checked[item]
                        ? "line-through text-muted-foreground/50"
                        : "text-foreground group-hover:text-forest dark:group-hover:text-terracotta"
                    }`}
                  >
                    {item}
                  </span>
                </label>
              ))}
            </div>
            <p className="mt-4 text-[11px] text-muted-foreground uppercase tracking-widest font-semibold">
              {packedCount} / {checklist.length} items packed
            </p>
          </div>
        ) : (
          <div className="p-6 rounded-md border border-dashed border-sand dark:border-border text-center bg-card/50">
            <p className="text-sm text-muted-foreground mb-3 font-sans">
              No packing items listed yet.
            </p>
            {allowEdit && (
              <Button
                variant="outline"
                size="sm"
                onClick={handleToggleEditMode}
                className="text-xs uppercase tracking-wider text-forest dark:text-ivory border-sand hover:bg-sand/30"
              >
                <Plus className="h-3.5 w-3.5 mr-1.5 text-terracotta" />
                Add Packing Checklist
              </Button>
            )}
          </div>
        )}
      </div>
    </SectionWrapper>
  );
}
