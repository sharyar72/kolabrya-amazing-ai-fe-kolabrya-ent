import React, { useState } from "react";
import { Box, Typography } from "@mui/material";
import CommonModal from "../Modal/common-modal";
import Input from "components/form/Input";
import Button from "../Button";
import { RoomService } from "services/roomservice";
import regex from "utils/regex";
import { toast } from "react-toastify";
import { useNavigate } from "@reach/router";

interface InviteKolabryaModalProps {
    onClose: () => void;
}

const InviteKolabryaModal: React.FC<InviteKolabryaModalProps> = ({ onClose }) => {
    const [meetingLink, setMeetingLink] = useState("");
    const [loading, setLoading] = useState(false);
    const navigate = useNavigate();

    const handleInvite = async () => {
        if (!meetingLink) {
            toast.error("Meeting link is required");
            return;
        }
        if (!regex.zoomLink.test(meetingLink)) {
            toast.error("Please enter a valid meeting link");
            return;
        }

        setLoading(true);
        try {
            const response = await RoomService.createRoom(
                "Interview", // Default title
                meetingLink,
                "", // otherContext
                "", // agenda
                undefined,
                new Date().toDateString(),
                new Date().toTimeString()
            );
            if (response.status === 200) {
                toast.success("Invite sent successfully");
                onClose();
                if (response.data?.body?.id) {
                    navigate(`/room/${response.data.body.id}/false`);
                }
            }
        } catch (error: any) {
            console.error("Error creating room:", error);
            toast.error(error?.response?.data?.message || "Something went wrong");
        } finally {
            setLoading(false);
        }
    };

    return (
        <CommonModal onClose={onClose} heading="Invite Kolabrya">
            <Box sx={{ width: "400px", p: 1 }}>
                <Typography sx={{ fontSize: "14px", color: "#6B7280", mb: 2 }}>
                    Paste your meeting link (Zoom, Teams, or Google Meet) to invite Kolabrya.
                </Typography>
                <Input
                    name="meetingLink"
                    placeholder="Example: https://zoom.us/j/123456789"
                    value={meetingLink}
                    onChange={(e: any) => setMeetingLink(e.target.value)}
                    sx={{ mb: 3 }}
                />
                <Box sx={{ display: "flex", gap: 2, mt: 1 }}>
                    <Button
                        label="Invite"
                        loading={loading}
                        onClick={handleInvite}
                        sx={{ flex: 1, py: 1 }}
                    />
                    <Button
                        label="Cancel"
                        severity="secondary"
                        onClick={onClose}
                        sx={{ flex: 1, py: 1, border: '1px solid #E5E7EB', color: '#374151' }}
                    />
                </Box>
            </Box>
        </CommonModal>
    );
};

export default InviteKolabryaModal;
