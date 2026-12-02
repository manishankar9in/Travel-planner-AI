import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import { Button } from "@/components/ui/button";
import { DotsHorizontalIcon } from "@radix-ui/react-icons";
import { Row } from "@tanstack/react-table";
import { Trash2Icon } from "lucide-react";

const DropDownActions = ({
  row,
  onDeleted,
}: {
  row: Row<any>;
  onDeleted?: () => void;
}) => {
  const handleDelete = async () => {
    try {
      const res = await fetch(`/api/expenses?id=${row.original._id}`, {
        method: "DELETE",
      });
      if (res.ok) {
        if (onDeleted) {
          onDeleted();
        } else {
          window.location.reload();
        }
      }
    } catch (e) {
      console.error(e);
    }
  };

  return (
    <DropdownMenu>
      <DropdownMenuTrigger asChild>
        <Button variant="ghost" className="h-8 w-8 p-0 cursor-pointer">
          <span className="sr-only">Open menu</span>
          <DotsHorizontalIcon className="h-4 w-4" />
        </Button>
      </DropdownMenuTrigger>
      <DropdownMenuContent align="end">
        <DropdownMenuLabel>Actions</DropdownMenuLabel>
        <DropdownMenuItem onClick={handleDelete} className="text-red-600 cursor-pointer">
          <Trash2Icon className="w-4 h-4 text-red-500 mr-2" />
          <span>Delete Expense</span>
        </DropdownMenuItem>
      </DropdownMenuContent>
    </DropdownMenu>
  );
};

export default DropDownActions;
