export function byId(id, root = document) {
  return root.getElementById(id);
}

export function createElement(tagName, className = "") {
  const element = document.createElement(tagName);
  if (className) element.className = className;
  return element;
}
