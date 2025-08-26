// Utility function to extract YouTube video ID from various URL formats
export const getYouTubeVideoId = (url) => {
  if (!url) return null;

  // Handle different YouTube URL formats
  const patterns = [
    /(?:youtube\.com\/watch\?v=|youtu\.be\/|youtube\.com\/embed\/|youtube\.com\/v\/|youtube\.com\/watch\?.*&v=)([^&\n?#]+)/,
    /youtube\.com\/watch\?.*v=([^&\n?#]+)/,
  ];

  for (const pattern of patterns) {
    const match = url.match(pattern);
    if (match) {
      return match[1];
    }
  }

  // If no pattern matches, try to extract from the end of the URL
  const urlParts = url.split("/");
  const lastPart = urlParts[urlParts.length - 1];

  // Remove query parameters if present
  const videoId = lastPart.split("?")[0];

  // YouTube video IDs are typically 11 characters
  if (videoId && videoId.length === 11) {
    return videoId;
  }

  return null;
};

// Validate if a string is a valid YouTube video ID
export const isValidYouTubeVideoId = (videoId) => {
  if (!videoId) return false;

  // YouTube video IDs are typically 11 characters and contain alphanumeric characters, hyphens, and underscores
  const videoIdPattern = /^[a-zA-Z0-9_-]{11}$/;
  return videoIdPattern.test(videoId);
};

// Get YouTube thumbnail URL from video ID
export const getYouTubeThumbnail = (videoId, quality = "maxresdefault") => {
  if (!videoId) return null;

  const qualities = {
    default: "default.jpg",
    medium: "mqdefault.jpg",
    high: "hqdefault.jpg",
    standard: "sddefault.jpg",
    maxres: "maxresdefault.jpg",
  };

  const qualityKey = qualities[quality] || qualities.maxres;
  return `https://img.youtube.com/vi/${videoId}/${qualityKey}`;
};
