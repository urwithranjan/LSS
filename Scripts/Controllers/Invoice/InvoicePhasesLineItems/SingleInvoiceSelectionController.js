lssMvcApp.controllerProvider.register("SingleInvoiceSelectionCtrl", ['$scope', '$controller', '$timeout', '$parse', '$http', 'commonLssService', function ($scope, $controller, $timeout, $parse, $http, commonLssService) {
    updateTokens();

    commonLssService.setTitle("Single Invoice Selection");
    $scope.$on("$locationChangeStart", function (event) {
        if (typeof ($scope.frmSingleInvoiceSelection) != 'undefined')
        confirmLeavePage(event, $scope.frmSingleInvoiceSelection.$dirty, commonLssService.getTarget())
    });

    //$('#layoutHeader').hide(); //Hide the layout header.
    //$('#layoutFooter').hide(); //Hide the layout footer.

    //$scope.Labels = GetScreenLocalizationLabels("SingleInvoice");
    $scope.Labels = commonLssService.getCurrentLabels();
    localStorageService.add("selInvOKClicked", false);
    var invIds = localStorageService.get("selectedinvoices").split(",");
    var newObject = [];
    localStorageService.add("selectedinvoice", invIds[0]);
    $scope.showInvSelection = true;
    $scope.invoicevm = invIds[0];

    for (var i = 0; i < invIds.length; i++) {
        newObject.push({ invoiceId: invIds[i] });
    }
    $scope.invoices = newObject;

    $("#btnInvOK").on("click", function () {
        localStorageService.add("selectedinvoice", $scope.invoicevm);
        localStorageService.add("selInvOKClicked", true);
        window.parent.$("#dlgInvSingle").data("kendoWindow").close();
    });


}]);