import React from "react";

import { Box } from "@mui/material";
import CommonModal from "../Modal/common-modal";
import Input from "components/form/Input";
import Button from "../Button";



interface EditTitleModalProps {
  open: boolean;
  onClose: () => void;
  title: string;
  setTitle: (value: string) => void;
  onSave: (title: string, botId: string) => void;
  botId: string;
  loading?: boolean;
}

const EditTitleModal: React.FC<EditTitleModalProps> = ({
  open,
  onClose,
  title,
  setTitle,
  onSave,
  botId,
  loading = false,
}) => {
  return (
    <CommonModal
      open={open}
      onClose={onClose}
      heading="Edit Title"
    >
      <Input
       name=''
        type="text"
        multiline
        rows={5}
        className="w-80"
        value={title}
        onChange={(e) => setTitle(e.target.value)}
        placeholder="Edit Title"
      />
      <Box sx={{ display: "flex", gap: 1.5, mt: 2 }}>
        <Button
          label="Save"
          sx={{ flex: 1, py: 0.5, fontSize: "0.875rem" }}
          severity="secondary"
          onClick={() => onSave(title, botId)}
        />
        <Button
          loading={loading}
          label="Cancel"
          sx={{ flex: 1, py: 0.5, fontSize: "0.875rem", bgcolor: "red" }}
          onClick={onClose}
        />
      </Box>
    </CommonModal>
  );
};

export default EditTitleModal;
