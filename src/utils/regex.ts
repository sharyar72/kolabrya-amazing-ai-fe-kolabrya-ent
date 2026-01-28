const regex = {
  email: /^[a-zA-Z0-9._%+-]+@[a-zA-Z0-9.-]+\.[a-zA-Z]{2,}$/,
  // zoomLink: /https:\/\/[\w-]*\.?zoom.us\/(j|my)\/[\d\w?=-]+/g,
  zoomLink: /^(https?:\/\/)?[\w\-]+(\.[\w\-]+)+[/#?]?.*$/,
};

export default regex;
