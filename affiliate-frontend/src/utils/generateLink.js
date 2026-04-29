export const generateTrackingLink = ({ offerId, user, subid }) => {
  if (!user?._id) {
    console.error("User not loaded");
    return "";
  }

  return `http://localhost:5000/track?offer_id=${offerId}&user_id=${user._id}${
    subid ? `&subid=${subid}` : ""
  }`;
};