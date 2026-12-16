/* One measured coordinate system for the native room and its DOM handoff. */
(function (root) {
  'use strict';
  function dimension(value) { return Math.max(1, Number(value) || 1); }
  function book(width, height) {
    width = dimension(width); height = dimension(height);
    var pageWidth = Math.max(1, Math.min(width * .86, Math.max(345, Math.min(500, width * .48)), (height - 112) * .625));
    return { width: pageWidth, height: pageWidth * 1.6, centerX: width / 2, centerY: height / 2 };
  }
  function phone(width, height) {
    width = dimension(width); height = dimension(height);
    var deviceWidth = Math.max(1, Math.min(width * .8, Math.max(280, Math.min(380, width * .42)), (height - 40) / 1.94));
    return { width: deviceWidth, height: deviceWidth * 1.94 };
  }
  var layout = { book: book, phone: phone };
  if (typeof module === 'object' && module.exports) module.exports = layout;
  else root.LightSceneLayout = layout;
})(typeof window === 'object' ? window : globalThis);
