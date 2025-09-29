lssMvcApp.controllerProvider.register("InvoiceDiscountCtrl", ['$scope', '$timeout', 'commonLssService', function ($scope, $timeout, commonLssService) {
    updateTokens();
    commonLssService.setTitle("Invoice Discount");
    $scope.$on("$locationChangeStart", function (event) {
        if (typeof ($scope.frmInvoiceDiscount) != 'undefined')
        confirmLeavePage(event, $scope.frmInvoiceDiscount.$dirty, commonLssService.getTarget())
    });
    
    //$('#layoutHeader').hide(); //Hide the layout header.
    //$('#layoutFooter').hide(); //Hide the layout footer.

    //$scope.Labels = GetScreenLocalizationLabels("InvoiceDiscountPrompt");
    $scope.Labels = commonLssService.getCurrentLabels();

    $scope.DisountValue = localStorageService.get("InvoiceDiscoutValue");
    localStorageService.add("InvoiceDiscoutValue", null);
    localStorageService.add("ApplyDiscountAndShowMessage", "Y");
    $scope.DontShowMessageAgain = false;
    var Part1 = $scope.Labels.lblEligible;
    var Part2 = $scope.Labels.lblApply;
    $scope.DiscountMessage = Part1 + " " + $scope.DisountValue * 100 + "%. " + Part2;
    $("#lblDiscountMessage").text(Part1 + " " + $scope.DisountValue * 100 + "%. " + Part2);
    $("#btnYes").on("click", function () {
        UpdateDontShowMessageIND();
        localStorageService.add("ApplyDiscountAndShowMessage", "N");
        $("#dialogDiscount").data("kendoWindow").close();
    });
    $("#btnNo").on("click", function () {
        UpdateDontShowMessageIND();
        localStorageService.add("ApplyDiscountAndShowMessage", "Y");
        $("#dialogDiscount").data("kendoWindow").close();
    });

    function UpdateDontShowMessageIND()
    {
        if ($scope.DontShowMessageAgain)
        {
            $.ajax({
                url: SaveDoNotShowMessageAPI,
                data: {
                    envId: localStorageService.get("userProfileData").EnvId,
                    empId: localStorageService.get("userProfileData").EmployeeId,
                    Phase: localStorageService.get("inv_PromptPayPhase") == null ? "recon" : localStorageService.get("inv_PromptPayPhase")
                },
                dataType: "json",
                async: false,
                success: function (result) {
                },
                error: function (result) {
                }
            });
        }
        
    }
    
    //function CheckDontShowChecked()
    //{
    //    var DontShowMessage;
    //    if ($scope.DontShowMessageAgain)
    //        return "true";
    //    else
    //        return "false";

    //}
}]);
