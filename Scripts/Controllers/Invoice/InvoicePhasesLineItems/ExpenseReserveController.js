lssMvcApp.controllerProvider.register("ExpenseReserveCtrl", ['$scope', '$controller', '$timeout', '$parse', '$http', 'commonLssService', function ($scope, $controller, $timeout, $parse, $http, commonLssService) {
    updateTokens();
    commonLssService.setTitle("Expense Reserves");
    $scope.Labels = commonLssService.getCurrentLabels();

    var expReserve;
    var invoiceId;

    $scope.resAndAmounts = '';
    $scope.currInvAmounts = '';
    $scope.otherInvAmounts = '';

    if (localStorageService.get("ThirdPartyExpense") == "true") { // Third party Expense Reserve

        //$('#layoutHeader').hide(); //Hide the layout header.
        //$('#layoutFooter').hide(); //Hide the layout footer.
        if (localStorageService.get("TPEExpenseReserve") !== undefined && localStorageService.get("TPEExpenseReserve") !== null) {
            expReserve = localStorageService.get("TPEExpenseReserve");
        }
        ExpenseId = localStorageService.get("ExpenseDX");
        $scope.CurrentReserveShareTxt = $scope.Labels.ExpR_SubHeading2TPE;

        $.ajax({
            url: getInvoicesAmountsTPEAPI,
            data: {
                EnvId: localStorageService.get("userProfileData").EnvId,
                //invoiceId: invoiceId,
                expenseId: ExpenseId,
                expenseReserveXML: expReserve

            },
            dataType: "json",
            async: false,
            cache: false,
            success: function (result) {
                if (result.split("#")[0] == "ERROR") {
                    //bootbox.dialog({
                    //    message: $scope.expenseReserveXML.split("#")[1],
                    //    title: "ERROR in reserve information. Either there are different amounts corresponding to the same reserve type Or one / more transaction types are repeated for multiple reserve types."
                    //});

                    showLssNotification('Info', "ERROR in reserve information. Either there are different amounts corresponding to the same reserve type Or one / more transaction types are repeated for multiple reserve types." + $scope.expenseReserveXML.split("#")[1], 'error');
                }
                else {
                    $scope.Amount = result;
                    // $scope.Amount = "abc#123~12$123~23#456~45$456~56#789~78$789~89#";
                    $scope.resAndAmounts = $scope.Amount.split("#")[1].split("$");
                    $scope.currInvAmounts = $scope.Amount.split("#")[2].split("$");
                    $scope.otherInvAmounts = $scope.Amount.split("#")[3].split("$");
                }
            }
        });
        //LSS-7024 Starts
        localStorageService.add("ThirdPartyExpense", false);
        //LSS-7024 Ends

    }
    else { // Invoice Expense reserve

        if (localStorageService.get("ExpenseReserve") !== undefined && localStorageService.get("ExpenseReserve") !== null) {
            expReserve = localStorageService.get("ExpenseReserve");
        }
        invoiceId = localStorageService.get("InvoiceDX");
        $scope.CurrentReserveShareTxt = $scope.Labels.ExpR_SubHeading2;

        $.ajax({
            url: GetInvoicesAmountsDx,
            data: {
                EnvId: localStorageService.get("userProfileData").EnvId,
                invoiceId: invoiceId,
                expenseReserveXML: expReserve

            },
            dataType: "json",
            async: false,
            cache: false,
            success: function (result) {
                if (result.split("#")[0] == "ERROR") {
                    //bootbox.dialog({
                    //    message: $scope.expenseReserveXML.split("#")[1],
                    //    title: "ERROR in reserve information. Either there are different amounts corresponding to the same reserve type Or one / more transaction types are repeated for multiple reserve types."
                    //});

                    showLssNotification('Info', "ERROR in reserve information. Either there are different amounts corresponding to the same reserve type Or one / more transaction types are repeated for multiple reserve types." + $scope.expenseReserveXML.split("#")[1], 'error');
                }
                else {
                    $scope.Amount = result;
                    // $scope.Amount = "abc#123~12$123~23#456~45$456~56#789~78$789~89#";
                    $scope.resAndAmounts = $scope.Amount.split("#")[1].split("$");
                    $scope.currInvAmounts = $scope.Amount.split("#")[2].split("$");
                    $scope.otherInvAmounts = $scope.Amount.split("#")[3].split("$");
                }
            }
        });

    }






    $scope.OkClick = function () {
        try {
            //As localStorageService.get("ThirdPartyExpense") is being set to false after loading the view expense reserve popup, so below condition is modified.
            // Now there is no way to check if this page is loaded from Third Party Expense or Analysis Line Items Expense Reserve button, so need to execute both close methods with try catch.
            //if (localStorageService.get("ThirdPartyExpense") == "true") {
            var dialogWindow = window.parent.$('#ReserveDialog').data("kendoWindow");
            if (typeof (dialogWindow) != 'undefined' && dialogWindow) {
                dialogWindow.close();
            }
            //}
        }
        catch (err) { }
        // else {
        try {
            $(".vwpanel").find(".vwpanel-close").trigger("click");
        }
        catch (err) { }
        //}
    };


}]);