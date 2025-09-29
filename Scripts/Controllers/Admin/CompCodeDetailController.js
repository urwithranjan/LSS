lssMvcApp.controllerProvider.register("CompCodeDetailsCtrl", ['$scope', '$controller', '$timeout', '$parse', '$http', 'commonLssService', function ($scope, $controller, $timeout, $parse, $http, commonLssService) {

    updateTokens();
    commonLssService.setTitle("ComplianceCode Details");

    //$scope.Labels = GetScreenLocalizationLabels("CompCodeDetails");
        $scope.Labels = commonLssService.getCurrentLabels();

    var SelectedCompCode = localStorageService.get("SelectedCompCode");
    $scope.Mode = localStorageService.get("CompCodeAction");

    if ($scope.Mode === "I") {
        $scope.CompCodeTitle = $scope.Labels.AddCompCode;
        $scope.CCHeader = $scope.Labels.CCHeader;
         $scope.ShowDeleteBtn = false;
        $scope.Image = "Content/images/appicons/AddComplianceCodeIcon.png";
    }
    else {
        $scope.ShowDeleteBtn = true;
        $scope.CompCodeTitle = $scope.Labels.EditCompCode;
        $scope.CCHeader = $scope.Labels.CCHeaderEdit + " " + SelectedCompCode;
        $scope.Image = "Content/images/appicons/UpdateComplianceCodeIcon.png";
    }

    $scope.CompCodeData = JSON.parse('{"CompCode":"","CompCodeDesc":"","LineItemTypeCode":"F","HourlyRateInd":"Y","StatusCode":"I","DetailedDesc":""}');

    var dsHrlyRate = [{ text: 'Y', value: 'Y' },
                    { text: 'N', value: 'N' }];

    var dsCblLIType = [{ text: 'Fee', value: 'F' },
                     { text: 'Expense', value: 'E' },
                     { text: 'Both', value: 'B' }];
    
    $("#cboHourlyRate").kendoComboBox({
        dataSource: dsHrlyRate,
        dataTextField: "text",
        dataValueField: "value"
    });

    $("#cboLIType").kendoComboBox({
        dataSource: dsCblLIType,
        dataTextField: "text",
        dataValueField: "value",
        databind: "value:$scope.CompCodeData.LineItemTypeCode"
    });

    LoadCompCodeScreen();

    function LoadCompCodeScreen() {
        if ($scope.Mode === "I") {
            SelectedCompCode == "-1";
            $("#txtCompCode").prop("disabled", false).removeClass("k-state-disabled");
            $("#btnDelete").addClass("ng-hide");
            //SetFocus('txtCompCode', 1000, 1);
        }
        else {
            if (SelectedCompCode !== "undefined" && SelectedCompCode !== null) {
                $("#txtCompCode").prop("disabled", true).addClass("k-state-disabled");
                $("#btnDelete").removeClass("ng-hide");
                $('#cboLIType').data("kendoComboBox").focus();
            }
            FetchScreendata();
        }
        $('#cboLIType').data("kendoComboBox").value($scope.CompCodeData.LineItemTypeCode);
        $('#cboHourlyRate').data("kendoComboBox").value($scope.CompCodeData.HourlyRateInd);
       
    }

    function FetchScreendata() {
        $.ajax({
            url: GetCompCodeDetailsAPI,
            data: {
                ComplianceCode: SelectedCompCode
            },
            async: false,
            cache: false,
            success: function (result) {
                $scope.CompCodeData = result;
            },
            error: function (result) {
                alert(result);
            }
        });
    }

    function FillCompCodeComboInfo() {
        $scope.CompCodeData.LineItemTypeCode = $('#cboLIType').data("kendoComboBox").value();
        $scope.CompCodeData.HourlyRateInd = $('#cboHourlyRate').data("kendoComboBox").value();
    }
    
    $scope.SaveCompCode = function (e) {
        e.preventDefault();
        if (CompCodeValidator.validate()) {
            FillCompCodeComboInfo();
            $.ajax({
                url: SaveComplianceCodeDetailsAPI,
                dataType: "json",
                data: {
                    Mode: $scope.Mode,
                    CompCodeDetails: JSON.stringify($scope.CompCodeData)
                },
                async: false,
                cache: false,
                success: function (result) {
                    var Msg = "";
                    if (result === 1) {
                        Msg = $scope.Labels.MsgCCExists;
                    }
                    else {
                        Msg = $scope.Labels.MsgCCSaved;
                        $(".vwpanel-close").click();
                    }

                    bootbox.alert({ message: Msg, title: $scope.Labels.MsgLSS });
                },
                error: function (result) {
                    alert(result);
                }
            });
        }
    };

    $scope.DeleteCompCode = function (e) {
        e.preventDefault();
        $.ajax({
            url: DeleteComplianceCodeAPI,
            dataType: "json",
            data: {
                CompCode: $scope.CompCodeData.CompCode
                },
            async: false,
            cache: false,
            success: function (result) {
                var Msg = $scope.Labels.MsgCCDeleted;
                if (result === 1)
                    Msg = $scope.Labels.MsgCCCantDelete + $scope.CompCodeData.CompCode + $scope.Labels.MsgCCInvoice;
                else if (result === 2)
                    Msg = $scope.Labels.MsgCCCantDelete + $scope.CompCodeData.CompCode + $scope.Labels.MsgCCPreInvoice;
                else if (result === 3)
                    Msg = $scope.Labels.MsgCCCantDelete + $scope.CompCodeData.CompCode + $scope.Labels.MsgCCSummary;

                bootbox.alert({ message: Msg, title: $scope.Labels.MsgLSS });
                $(".vwpanel-close").click();
            },
            error: function (result) {
                alert(result);
            }
        });
    }

    $scope.CancelClick = function (e) {
        $(".vwpanel-close").click();
    };

    var CompCodeValidator = $("#CompCodeDtls").kendoValidator({
        rules: {
            CCodeRule: function (input) {
                var isValid = true;
                if (input.is("[name=txtCompCode]")) {
                    if ($scope.CompCodeData.CompCode == "")
                        isValid = false;
                }
                return isValid;
            },
            CCDescRule: function (input) {
                var isValid = true;
                if (input.is("[name=txtCompDesc]")) {
                    if ($scope.CompCodeData.CompCodeDesc == "")
                        isValid = false;
                }
                return isValid;
            }
        },
        messages: {
            CCodeRule: $scope.Labels.CCReq,
            CCDescRule: $scope.Labels.CCDReq
        }
    }).data("kendoValidator");

}]);
