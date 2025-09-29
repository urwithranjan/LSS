lssMvcApp.controllerProvider.register("FlatAmntRdctCtrl", ['$scope', '$controller', '$timeout', '$parse', '$http', 'commonLssService', function ($scope, $controller, $timeout, $parse, $http, commonLssService) {
    updateTokens();

    commonLssService.setTitle("Flat Amount Reduction");
    $scope.$on("$locationChangeStart", function (event) {
        if (typeof ($scope.frmFlatAmntRdct) != 'undefined')
            confirmLeavePage(event, $scope.frmFlatAmntRdct.$dirty, commonLssService.getTarget())
    });

    //$('#layoutHeader').hide(); //Hide the layout header.
    //$('#layoutFooter').hide(); //Hide the layout footer.

    //var url = window.location.hash;
    //var QueryStringValues = url.substring(url.lastIndexOf('/') + 1);
    var params = commonLssService.getPopupParameters();
    if (params !== undefined)
        var _selectedInvoiceId = params.selectedInvoiceId;
    
    var _envid = localStorageService.get("userProfileData").EnvId;
    var FeeReductionVal;
    var ExpReductionVal;
    localStorageService.add("FlatReductionAmntInfo", null);
    //$scope.Labels = GetScreenLocalizationLabels("GlobalUpdate");
    $scope.Labels = commonLssService.getCurrentLabels();

    $("#txtFeeReduction").kendoNumericTextBox({
        decimals: 2,
        spinners: false
    });

    $("#txtExpReduction").kendoNumericTextBox({
        decimals: 2,
        spinners: false
    });

    var FeeReductiontxtbox = $("#txtFeeReduction").data("kendoNumericTextBox");
    var ExpReductiontxtbox = $("#txtExpReduction").data("kendoNumericTextBox");

    FeeReductiontxtbox.bind("change", function () {
        if (FeeReductiontxtbox.value() !== null) {
            FeeReductionVal = FeeReductiontxtbox.value().toFixed(2);
            if (FeeReductionVal > 0) {
                $("#txtFeeRR").prop("disabled", false).removeClass("k-state-disabled");
            }
            else {
                $("#txtFeeRR").val("");
                $("#txtFeeRR").prop("disabled", true).addClass("k-state-disabled");
            }
        }
        else {
            FeeReductionVal = parseFloat(0).toFixed(2);
            $("#txtFeeRR").val("");
            $("#txtFeeRR").prop("disabled", true).addClass("k-state-disabled");
        }
        $scope.TotalReductionAmnt = (parseFloat(FeeReductionVal) + parseFloat(ExpReductionVal)).toFixed(2);
        $scope.NewInvoiceTotal = (parseFloat($scope.TotalInvoiceAmnt) - parseFloat($scope.TotalReductionAmnt)).toFixed(2);
        if ($scope.$root.$$phase != '$apply' && $scope.$root.$$phase != '$digest') {
            $scope.$apply();
        }

    });

    ExpReductiontxtbox.bind("change", function () {
        if (ExpReductiontxtbox.value() !== null) {
            ExpReductionVal = ExpReductiontxtbox.value().toFixed(2);
            if (ExpReductionVal > 0) {
                $("#txtExpRR").prop("disabled", false).removeClass("k-state-disabled");
            }
            else {
                $("#txtExpRR").val("");
                $("#txtExpRR").prop("disabled", true).addClass("k-state-disabled");
            }
        }
        else {
            ExpReductionVal = parseFloat(0).toFixed(2);
            $("#txtExpRR").val("");
            $("#txtExpRR").prop("disabled", true).addClass("k-state-disabled");
        }
        $scope.TotalReductionAmnt = (parseFloat(FeeReductionVal) + parseFloat(ExpReductionVal)).toFixed(2);
        $scope.NewInvoiceTotal = (parseFloat($scope.TotalInvoiceAmnt) - parseFloat($scope.TotalReductionAmnt)).toFixed(2);
        if ($scope.$root.$$phase != '$apply' && $scope.$root.$$phase != '$digest') {
            $scope.$apply();
        }

    });

    $.ajax({
        url: getFeeExpenseTotalsAPI,
        data: {
            EnvId: _envid,
            Invoiceid: _selectedInvoiceId
        },
        async: false,
        cache: false,
        dataType: "json",
        success: function (result) {
            CustomiseScreen(result);
        },
        error: function (result) {
            alert(result);
        }
    });

    function CustomiseScreen(obj) {
        $scope.FlatReductionAmntInfo = obj;
        $scope.FeeAmt = parseFloat(obj.FeeAmnt).toFixed(2);
        $scope.ExpenseAmt = parseFloat(obj.ExpenseAmnt).toFixed(2);
        if ($scope.FeeAmt === $scope.Labels.ZeroVal || $scope.FeeAmt === "undefined" || $scope.FeeAmt === null) {
            $scope.FeeAmt = parseFloat(0).toFixed(2);
            FeeReductiontxtbox.enable(false);
            $("#txtFeeRR").prop("disabled", true).addClass("k-state-disabled");
            $("#txtFeeReduction").prop("disabled", true).addClass("k-state-disabled");
            $("#FeeReductionlink").prop("disabled", true).addClass("k-state-disabled");
        }
        if ($scope.ExpenseAmt === $scope.Labels.ZeroVal || $scope.ExpenseAmt === "undefined" || $scope.ExpenseAmt === null) {
            $scope.ExpenseAmt = parseFloat(0).toFixed(2);
            ExpReductiontxtbox.enable(false);
            $("#txtExpRR").prop("disabled", true).addClass("k-state-disabled");
            $("#txtExpReduction").prop("disabled", true).addClass("k-state-disabled");
            $("#ExpReductionlink").prop("disabled", true).addClass("k-state-disabled");
        }
        FeeReductionVal = parseFloat(0).toFixed(2);
        ExpReductionVal = parseFloat(0).toFixed(2);
        $("#txtFeeRR").prop("disabled", true).addClass("k-state-disabled");
        $("#txtExpRR").prop("disabled", true).addClass("k-state-disabled");
        $scope.TotalInvoiceAmnt = (parseFloat($scope.FeeAmt) + parseFloat($scope.ExpenseAmt)).toFixed(2);
        $scope.TotalReductionAmnt = parseFloat(0).toFixed(2);
        $scope.NewInvoiceTotal = (parseFloat($scope.TotalInvoiceAmnt) - parseFloat($scope.TotalReductionAmnt)).toFixed(2);
    }

    $("#btnSave").on("click", function () {
        if (FlatReductionAmntValidator.validate()) {
            $scope.FlatReductionAmntInfo.FeeAmnt = $scope.FeeAmt == null ? "" : $scope.FeeAmt;
            $scope.FlatReductionAmntInfo.ExpenseAmnt = $scope.ExpenseAmt == null ? "" : $scope.ExpenseAmt;
            $scope.FlatReductionAmntInfo.FeeReductionAmnt = FeeReductionVal
            $scope.FlatReductionAmntInfo.ExpenseReductionAmnt = ExpReductionVal
            $scope.FlatReductionAmntInfo.FeeReductionReason = $scope.FeeReductionReason == null ? "" : $scope.FeeReductionReason;
            $scope.FlatReductionAmntInfo.ExpenseReductionReason = $scope.ExpenseReductionReason == null ? "" : $scope.ExpenseReductionReason;
            $scope.FlatReductionAmntInfo.InvoiceId = _selectedInvoiceId;
            localStorageService.add("FlatReductionAmntInfo", $scope.FlatReductionAmntInfo);
            window.parent.$("#dlgFlatAmntReduction").data("kendoWindow").close();
        }
    });

    $scope.LoadFeeReductionReason = function () {
        if (FeeReductionVal > 0) {

            var params = { "CommentType": "FRC" }
            commonLssService.setPopupParameters(params);

            var _url = returnAppUrl(true) + "/Views/Invoice/InvoicePhasesLineItems/NoticeLetter.html?POPUP=true";
            //var _url = returnAppUrl(true) + "?popup=/Invoice/InvoicePhasesLineItems/NoticeLetter/FRC";
            commonLssService.showInModalWindow($("#dialogFRCNotice"), $scope.dialogNotice, "Reduction Reason", _url, $(window).width() - 130 + "px", $(window).height() - 100 + "px", null, $scope.onFeeRRpopclose);
        }
    }

    $scope.onFeeRRpopclose = function () {
        $scope.FeeReductionReason = localStorageService.get("NoticeLetterComment");
        if ($("#dialogFRCNotice") !== undefined && $("#dialogFRCNotice").data("kendoWindow")) {
            var dialogFRC = $("#dialogFRCNotice").data("kendoWindow");
            dialogFRC.content("");
        }
        if ($scope.$root.$$phase != '$apply' && $scope.$root.$$phase != '$digest') {
            $scope.$apply();
        }
        //if ($("#dialogNotice") !== undefined && $("#dialogNotice").data("kendoWindow")) {
        //    var dialog = $("#dialogNotice").data("kendoWindow");
        //    dialog.destroy();
        //    $("<div id='dialogNotice'></div>").insertAfter("#dialogTemp");
        //}
    }

    $scope.LoadExpReductionReason = function () {
        if (ExpReductionVal > 0) {
            var params = { "CommentType": "FRC" }
            commonLssService.setPopupParameters(params);

            var _url = returnAppUrl(true) + "/Views/Invoice/InvoicePhasesLineItems/NoticeLetter.html?POPUP=true";
            //var _url = returnAppUrl(true) + "?popup=/Invoice/InvoicePhasesLineItems/NoticeLetter/FRC";
            //commonLssService.showInModalWindow($("#dialogNotice"), $scope.dialogNotice, "Reduction Reason", _url, $(window).width() - 130 + "px", $(window).height() - 50 + "px", null, $scope.onFeeRRpopclose);
            commonLssService.showInModalWindow($("#dialogFRCNotice"), $scope.dialogNotice, "Reduction Reason", _url, $(window).width() - 130 + "px", $(window).height() - 100 + "px", null, $scope.onExpRRpopclose);
        }
    }

    $scope.onExpRRpopclose = function () {
        $scope.ExpenseReductionReason = localStorageService.get("NoticeLetterComment");
        if ($("#dialogFRCNotice") !== undefined && $("#dialogFRCNotice").data("kendoWindow")) {
            var dialogFRC = $("#dialogFRCNotice").data("kendoWindow");
            dialogFRC.content("");
        }
        if ($scope.$root.$$phase != '$apply' && $scope.$root.$$phase != '$digest') {
            $scope.$apply();
        }
        //if ($("#dialogNotice") !== undefined && $("#dialogNotice").data("kendoWindow")) {
        //    var dialog = $("#dialogNotice").data("kendoWindow");
        //    dialog.destroy();
        //    $("<div id='dialogNotice'></div>").insertAfter("#dialogTemp");
        //}
    }

    var FlatReductionAmntValidator = $("#FlatAmntReduction").kendoValidator({
        rules: {
            FeeRRRule: function (input) {
                var isValid = true;
                if (input.is("[name=txtFeeRR]")) {
                    if ((FeeReductionVal !== null && FeeReductionVal !== undefined) && ($scope.FeeReductionReason === null || $scope.FeeReductionReason === undefined || $scope.FeeReductionReason === ""))
                        isValid = false;
                }
                return isValid;
            },
            FeeReductionAmountRule: function (input) {
                var isValid = true;
                if (input.is("[name=txtFeeReduction]")) {
                    if ((FeeReductionVal !== null && typeof (FeeReductionVal) !== 'undefined')) {
                        FeeReductionVal = parseFloat(FeeReductionVal);
                        $scope.FeeAmt = parseFloat($scope.FeeAmt);
                        if (!isNaN(FeeReductionVal) && !isNaN($scope.FeeAmt)) {
                            if (FeeReductionVal > $scope.FeeAmt) {
                                isValid = false;
                            }
                        } else {
                            isValid = false;
                        }
                    } else {
                        isValid = false;
                    }
                }
                return isValid;
            },
            ExpRRRule: function (input) {
                var isValid = true;
                if (input.is("[name=txtExpRR]")) {
                    if ((ExpReductionVal !== null && ExpReductionVal !== undefined) && ($scope.ExpenseReductionReason === null || $scope.ExpenseReductionReason === undefined || $scope.ExpenseReductionReason === ""))
                        isValid = false;
                }
                return isValid;
            },
            ExpReductionAmountRule: function (input) {
                var isValid = true;
                if (input.is("[name=txtExpReduction]")) {
                    if ((ExpReductionVal !== null && typeof (ExpReductionVal) !== 'undefined')) {
                        ExpReductionVal = parseFloat(ExpReductionVal);
                        $scope.ExpenseAmt = parseFloat($scope.ExpenseAmt);
                        if (!isNaN(ExpReductionVal) && !isNaN($scope.ExpenseAmt)) {
                            if (ExpReductionVal > $scope.ExpenseAmt)
                                isValid = false;
                        } else {
                            isValid = false;
                        }
                    } else {
                        isValid = false;
                    }
                }
                return isValid;
            }
        },
        messages: {
            FeeRRRule: $scope.Labels.FEERRRule,
            ExpRRRule: $scope.Labels.ExpRRRule,
            FeeReductionAmountRule: $scope.Labels.FeeReductionAmountRule,
            ExpReductionAmountRule: $scope.Labels.ExpReductionAmountRule
        }
    }).data("kendoValidator");

}]);