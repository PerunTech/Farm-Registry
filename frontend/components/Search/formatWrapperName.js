export const formatWrapperName = (businessObjectName = '') =>
  businessObjectName
    .replace(/\d/g, '')
    .replace(/_$/, '')
    .replace(/(\w)(\w*)/g, (g0, g1, g2) => g1.toUpperCase() + g2.toLowerCase())
    .replace(/_/g, '')
    .trim();
