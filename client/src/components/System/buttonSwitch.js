import $ from "jquery";

$(document).on('click', '.onoff', function() {
  $(this).toggleClass('onoff-off');
  $(this).toggleClass('onoff-on');
});