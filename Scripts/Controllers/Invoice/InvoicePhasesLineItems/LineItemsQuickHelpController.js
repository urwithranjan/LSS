lssMvcApp.controllerProvider.register("LineItemsQuickHelpCtrl", ['$scope', '$sce', '$timeout', '$http', '$controller', 'commonLssService', '$filter', function ($scope, $sce, $timeout, $http, $controller, commonLssService, $filter) {
    updateTokens();
    //commonLssService.setTitle("Panel Line Item Notes");
    //kendo.ui.progress($("#PaneLineItemNotesDiv"), true);
    $scope.Labels = commonLssService.getCurrentLabels();

    $scope.PrintQuickHelp = function () {
        var newWin = window.open('', 'Print-Window');
        newWin.document.open();
        newWin.document.write('<html><body onload="window.print()">' + '<img src="Content/images/QuickHelpPrint.png" />' + '</body></html>');
        newWin.document.close();
        newWin.focus();
        return true;
    }

}]);
