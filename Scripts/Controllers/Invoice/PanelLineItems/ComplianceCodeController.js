lssMvcApp.controller("ComplianceCdCtrl", ['$scope', '$controller', '$parse', '$http', 'commonLssService', function ($scope, $controller, $parse, $http, commonLssService) {
    var url = window.location.pathname;
    var Ids = url.substring(url.lastIndexOf('/') + 1);
    var invIds = Ids.split(",")[0];
    var _popupIndicator = Ids.split(",")[1];

    if (_popupIndicator === "POPUP") {
        $('#layoutHeader').hide(); //Hide the layout header.
        $('#layoutFooter').hide(); //Hide the layout footer.
        $('#btnClose').hide();
    }
    

}]);