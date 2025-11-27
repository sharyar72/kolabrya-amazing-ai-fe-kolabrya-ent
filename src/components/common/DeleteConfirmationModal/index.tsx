import * as React from "react";
import Box from "@mui/material/Box";
import Typography from "@mui/material/Typography";
import Button from "../Button";

interface DeleteConfirmationModalProps {
  onClose: () => void;
  confirmFunction: () => void;
  loading?: boolean;
  text?: string;
  titleText?: string
}

const DeleteConfirmationModal: React.FC<DeleteConfirmationModalProps> = ({
  onClose,
  confirmFunction,
  loading = false,
  text,
  titleText
}) => {
  return (
    <React.Fragment>
      <Box>
        <Typography component="h2" className="!font-medium !text-base">
          {titleText ? titleText : 'Confirm Deletion'}
        </Typography>
        <Typography variant="body2" sx={{ mt: 1, color: "text.secondary" }}>
          {text === undefined || text === null
            ? 'Are you sure you want to delete this meeting? This action cannot be undone.'
            : text}
        </Typography>

      </Box>
      <Box sx={{ display: "flex", gap: 1.5, mt: 2 }}>
        <Button
          label="No"
          sx={{ flex: 1, py: 0.5, fontSize: "0.875rem" }}
          severity="secondary"
          onClick={onClose}
        />
        <Button
          loading={loading}
          label="Yes"
          sx={{ flex: 1, py: 0.5, fontSize: "0.875rem", bgcolor: "red" }}
          onClick={confirmFunction}
        />
      </Box>
    </React.Fragment>
  );
};

export default DeleteConfirmationModal;
