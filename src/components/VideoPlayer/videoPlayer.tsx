import React, { useState } from "react";

const VideoPlayer = () => {
  const [isPlaying, setIsPlaying] = useState(false);

  const handlePlayPause = () => {
    setIsPlaying(!isPlaying);
  };

  const videoUrl = "https://www.youtube.com/embed/Jt0NZH_ocbs";

  return (
    <div>
      <iframe
        style={{
          borderRadius: "8px",
        }}
        title="YouTube Video"
        width="100%"
        height="315px"
        src={videoUrl}
        frameBorder="0"
        allowFullScreen
        onPlay={handlePlayPause}
        onPause={handlePlayPause}
      />
    </div>
  );
};

export default VideoPlayer;
