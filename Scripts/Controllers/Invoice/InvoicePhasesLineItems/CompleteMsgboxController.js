lssMvcApp.controllerProvider.register("CompleteMsgboxCtrl", ['$scope', '$controller', '$timeout', '$parse', '$http', 'commonLssService', function ($scope, $controller, $timeout, $parse, $http, commonLssService) {
    updateTokens();
    $scope.$on("fieldSettingsLoaded", function (e, labels) {
    commonLssService.setTitle("Complete");
    $scope.$on("$locationChangeStart", function (event) {
        if (typeof ($scope.frmCompleteMsgBox) != 'undefined')
        confirmLeavePage(event, $scope.frmCompleteMsgBox.$dirty, commonLssService.getTarget())
    });

    //$('#layoutHeader').hide(); //Hide the layout header.
    //$('#layoutFooter').hide(); //Hide the layout footer.

    localStorageService.add("ProcessFIN", "N");
    localStorageService.add("ProcessNOT", "N");
    $scope.ProcessNotification = false;
    $scope.ProcessFinalization = false;
    $scope.lstNotInvoices = [];
    $scope.lstFINInvoices = [];
    var HasNOT = false;
    var HasFIN = false;
    $scope.Labels = commonLssService.getCurrentLabels();
    $scope.lstNotInvoices = localStorageService.get("NOTInv") == null ? []: localStorageService.get("NOTInv").split(",");
    $scope.lstFINInvoices = localStorageService.get("FINInv") == null ? [] : localStorageService.get("FINInv").split(",");

    if ($scope.lstNotInvoices.length > 0)
        HasNOT = true;

    if ($scope.lstFINInvoices.length > 0)
        HasFIN = true;

    $scope.NOTMsgContent = $scope.Labels.NotificationLetterEmailNotSent;
    $scope.FINMsgContent = $scope.Labels.InvoiceRecapLetterEmailNotSent;


    if (HasNOT && HasFIN) {
        $scope.ShowNOTDiv = true;
        $scope.ShowFINDiv = false;
    }
    else if (HasNOT)
    {
        $scope.ShowNOTDiv = true;
        $scope.ShowFINDiv = false;
    }
    else if (HasFIN)
    {
        $scope.ShowNOTDiv = false;
        $scope.ShowFINDiv = true;
    }


    $("#btnNOTYes").on("click", function () {        
        $scope.ProcessNotification = "Y";
        localStorageService.add("ProcessNOT", $scope.ProcessNotification);
        if (HasFIN)
        {
            $scope.ShowNOTDiv = false;
            $scope.ShowFINDiv = true;
            if ($scope.$root.$$phase != '$apply' && $scope.$root.$$phase != '$digest') {
                $scope.$apply();
            }

        }
        else{
            window.parent.$("#dlgMsgBox").data("kendoWindow").close();
        }
        
    });

    $("#btnNOTNo").on("click", function () {
        $scope.ProcessNotification = "N";
        localStorageService.add("ProcessNOT", $scope.ProcessNotification);
        if (HasFIN) {
            $scope.ShowNOTDiv = false;
            $scope.ShowFINDiv = true;
            if ($scope.$root.$$phase != '$apply' && $scope.$root.$$phase != '$digest') {
                $scope.$apply();
            }

        }
        else{
            window.parent.$("#dlgMsgBox").data("kendoWindow").close();
        }

        
    });

    $("#btnFINYes").on("click", function () {        
        $scope.ProcessFinalization = "Y";
        localStorageService.add("ProcessFIN", $scope.ProcessFinalization);
        window.parent.$("#dlgMsgBox").data("kendoWindow").close();
    });

    $("#btnFINNo").on("click", function () {
        $scope.ProcessFinalization = "N";
        localStorageService.add("ProcessFIN", $scope.ProcessFinalization);
        window.parent.$("#dlgMsgBox").data("kendoWindow").close();
    });

    });
}]);