lssMvcApp.controllerProvider.register("ParentCompanyOptionsCtrl", ['$scope', 'commonLssService', '$http', '$state', function ($scope, commonLssService, $http, $state) {
    updateTokens();

    commonLssService.setTitle("Parent Company Options");

    var Env = localStorageService.get("userProfileData").EnvId;
    var EmployeeId = localStorageService.get("userProfileData").EmployeeId;
    //$scope.Labels = GetScreenLocalizationLabels("AdminSysOptsParentCoOpts");
    var enableLegalDataAnalyticsUsageRate = 0;
    $scope.Labels = commonLssService.getCurrentLabels();

    /*Validations Section */

    function isNumeric(aValue) {
        if (isNaN(aValue * 1))
            return false;
        return true;
    }
    SetFocus('txtCompanyName', 1000, 1);
    var validator = $("#parentCompanyForm").kendoValidator({

        rules: {
            ServiceRateRule: function (input) {
                var isValid = true;
                var ServiceRateVal = $('#txtServiceFeeRate').val();
                if (input.is("[name=txtServiceFeeRate]")) {
                    if (typeof ServiceRateVal == null || ServiceRateVal == "")
                        isValid = false;
                }
                return isValid;
            },

            ServiceRateNumericRule: function (input) {
                var isValid = true;
                var ServiceRateVal = $('#txtServiceFeeRate').val();
                if (input.is("[name=txtServiceFeeRate]")) {
                    if (ServiceRateVal != "" && (!isNumeric(ServiceRateVal) || !(ServiceRateVal.toString() === Number(ServiceRateVal).toString())))
                        isValid = false;
                }
                return isValid;
            },

            UTBMSLitIdRule: function (input) {
                var isValid = true;
                var UTBMSLitIdVal = $('#txtUTBMSLitId').val();
                if (input.is("[name=txtUTBMSLitId]")) {
                    if (typeof UTBMSLitIdVal == null || UTBMSLitIdVal == "")
                        isValid = false;
                }
                return isValid;
            },

            UTBMSLitIdNumericRule: function (input) {
                var isValid = true;
                var UTBMSLitIdVal = $('#txtUTBMSLitId').val();
                if (input.is("[name=txtUTBMSLitId]")) {
                    if (UTBMSLitIdVal != "" && !isNumeric(UTBMSLitIdVal))
                        isValid = false;
                }
                return isValid;
            },

            UTBMSActIdRule: function (input) {
                var isValid = true;
                var UTBMSActIdVal = $('#txtUTBMSActId').val();
                if (input.is("[name=txtUTBMSActId]")) {
                    if (typeof UTBMSActIdVal == null || UTBMSActIdVal == "")
                        isValid = false;
                }
                return isValid;
            },

            UTBMSActIdNumericRule: function (input) {
                var isValid = true;
                var UTBMSActIdVal = $('#txtUTBMSActId').val();
                if (input.is("[name=txtUTBMSActId]")) {
                    if (UTBMSActIdVal != "" && !isNumeric(UTBMSActIdVal))
                        isValid = false;
                }
                return isValid;
            },

            UTBMSExpIdRule: function (input) {
                var isValid = true;
                var UTBMSExpIdVal = $('#txtUTBMSExpId').val();
                if (input.is("[name=txtUTBMSExpId]")) {
                    if (typeof UTBMSExpIdVal == null || UTBMSExpIdVal == "")
                        isValid = false;
                }
                return isValid;
            },

            UTBMSExpIdNumericRule: function (input) {
                var isValid = true;
                var UTBMSExpIdVal = $('#txtUTBMSExpId').val();
                if (input.is("[name=txtUTBMSExpId]")) {
                    if (UTBMSExpIdVal != "" && !isNumeric(UTBMSExpIdVal))
                        isValid = false;
                }
                return isValid;
            },

            UTBMSConIdRule: function (input) {
                var isValid = true;
                var UTBMSConIdVal = $('#txtUTBMSConId').val();
                if (input.is("[name=txtUTBMSConId]")) {
                    if (typeof UTBMSConIdVal == null || UTBMSConIdVal == "")
                        isValid = false;
                }
                return isValid;
            },

            UTBMSConIdNumericRule: function (input) {
                var isValid = true;
                var UTBMSConIdVal = $('#txtUTBMSConId').val();
                if (input.is("[name=txtUTBMSConId]")) {
                    if (UTBMSConIdVal != "" && !isNumeric(UTBMSConIdVal))
                        isValid = false;
                }
                return isValid;
            },
            LegalDataAnalyticsUsageRateRule: function (input) {
                var isValid = true;
                var LegalDataAnalyticsUsageRateVal = $('#txtLegalDataAnalyticsUsageRate').val();
                if (input.is("[name=txtLegalDataAnalyticsUsageRate]")) {
                    if (typeof LegalDataAnalyticsUsageRateVal == null || LegalDataAnalyticsUsageRateVal == "")
                        isValid = false;
                }
                return isValid;
            },

            LegalDataAnalyticsUsageRateNumericRule: function (input) {
                var isValid = true;
                var LegalDataAnalyticsUsageRateVal = $('#txtLegalDataAnalyticsUsageRate').val();
                if (input.is("[name=txtLegalDataAnalyticsUsageRate]")) {
                    if (LegalDataAnalyticsUsageRateVal != "" && (!isNumeric(LegalDataAnalyticsUsageRateVal) || !(LegalDataAnalyticsUsageRateVal.toString() === Number(LegalDataAnalyticsUsageRateVal).toString())))
                        isValid = false;
                }
                return isValid;
            }
        },
        messages: {
            ServiceRateRule: $scope.Labels.ErrorMsgServiceFeeRate,
            ServiceRateNumericRule: $scope.Labels.ErrorMsgServiceFeeRateNum,
            UTBMSLitIdRule: $scope.Labels.ErrorMsgUTBMSLitId,
            UTBMSLitIdNumericRule: $scope.Labels.ErrorMsgUTBMSLitIdNum,
            UTBMSActIdRule: $scope.Labels.ErrorMsgUTBMSActId,
            UTBMSActIdNumericRule: $scope.Labels.ErrorMsgUTBMSActIdNum,
            UTBMSExpIdRule: $scope.Labels.ErrorMsgUTBMSExpId,
            UTBMSExpIdNumericRule: $scope.Labels.ErrorMsgUTBMSExpIdNum,
            UTBMSConIdRule: $scope.Labels.ErrorMsgUTBMSConId,
            UTBMSConIdNumericRule: $scope.Labels.ErrorMsgUTBMSConIdNum,
            LegalDataAnalyticsUsageRateRule: $scope.Labels.ErrorMsgLegalDataAnalytics,
            LegalDataAnalyticsUsageRateNumericRule: $scope.Labels.ErrorMsgLegalDataAnalyticsNum
        }
    }).data("kendoValidator");

    /* End Validations section*/

    // JSON Data for Parent Company Type

    var data = [{ text: "Corporate", value: "C" },
{ text: "Insurance", value: "I" }
    ];

    // End Data 

    // Creating Kendo Drop Down List for Parent Company Type
    $("#cbCompanyType").kendoDropDownList({
        dataTextField: "text",
        dataValueField: "value",
        dataSource: data,
        index: 0
    });

    // End DDL generation

    // Get Default values on click of Default Button
    $scope.Default = function () {
        $scope.txtCompanyName = "Your Parent Company Name";
        $('#cbCompanyType').data("kendoDropDownList").value("C");
        $scope.txtCompanyNameRef = "";
        $scope.rbUTBMSReq = 'Y';
        $scope.txtServiceFeeRate = 0;
        $scope.txtUTBMSLitId = 1002;
        $scope.txtUTBMSActId = 1017;
        $scope.txtUTBMSExpId = 1016;
        $scope.txtUTBMSConId = 1018;
        $scope.txtUrl = "";
        $scope.txtInternalUrl = "";
        // Added Legal Data Analytics-- Manika
        $scope.rbEnableLegalDataAnalytics = 'Y';
        $scope.txtLegalDataAnalyticsUsageRate = 0;
    };

    //End Getting Default Values

    //Get Default Values from database when ther page gets loaded 

    $scope.DefaultOnLoad = function () {
        $.ajax({
            url: getParentCompanyOptions,
            data: {
                envId: Env,
            },
            dataType: "json",
            async: false,
            success: function (result) {
                $scope.txtCompanyName = result[0].PARENT_COMPANY_NAME;
                $('#cbCompanyType').data("kendoDropDownList").value(result[0].PARENT_COMPANY_TYPE_CD); // DDL
                $scope.txtCompanyNameRef = result[0].PARENT_COMPANY_NAME_REFERENCE;
                $scope.rbUTBMSReq = result[0].UTBMS_CODES_REQUIRED_IND;
                $scope.txtServiceFeeRate = result[0].SERVICE_FEE_RATE;
                $scope.txtUTBMSLitId = result[0].UTBMS_LIT_UCODE_SET_ID;
                $scope.txtUTBMSActId = result[0].UTBMS_ACT_UCODE_SET_ID;
                $scope.txtUTBMSExpId = result[0].UTBMS_EXP_UCODE_SET_ID;
                $scope.txtUTBMSConId = result[0].UTBMS_CON_UCODE_SET_ID;
                $scope.txtUrl = result[0].URL;
                $scope.txtInternalUrl = result[0].INTERNAL_URL;
                // Added Legal Data Analytics-- Manika
                $scope.rbEnableLegalDataAnalytics = result[0].ENABLE_LEGAL_DATA_ANALYTICS;
                $scope.txtLegalDataAnalyticsUsageRate = result[0].LEGAL_DATA_ANALYTICS_USAGE_RATE;
                enableLegalDataAnalyticsUsageRate = result[0].LEGAL_DATA_ANALYTICS_USAGE_RATE;
                if ($scope.rbEnableLegalDataAnalytics == 'Y') {
                    $scope.disableEnabletxtLegalDataAnalyticsUsageRate = false;
                }
                else if ($scope.rbEnableLegalDataAnalytics == 'N' || $scope.rbEnableLegalDataAnalytics == null || $scope.rbEnableLegalDataAnalytics == undefined || $scope.rbEnableLegalDataAnalytics == "") {
                    $scope.disableEnabletxtLegalDataAnalyticsUsageRate = true;
                    $scope.rbEnableLegalDataAnalytics = 'N';
                }
            },
            error: function (result) {
            }
        });
    };

    // End getting Database values

    //Get Values from database on load
    $scope.DefaultOnLoad();
    //End Database values fetch on load



    $scope.Save = function () {

        if (validator.validate()) {
            $.ajax({
                url: updateParentCompanyOptions,
                data: {
                    envId: Env,
                    parentCompanyName: $scope.txtCompanyName,
                    parentCompanyTypeCd: $('#cbCompanyType').data("kendoDropDownList").value(),
                    parentCompanyNameRef: $scope.txtCompanyNameRef,
                    UTBMSCodeReqInd: $scope.rbUTBMSReq,
                    serviceFeeRate: $scope.txtServiceFeeRate,
                    UTBMS_LIT_UCODE_SET_ID: $scope.txtUTBMSLitId,
                    UTBMS_ACT_UCODE_SET_ID: $scope.txtUTBMSActId,
                    UTBMS_EXP_UCODE_SET_ID: $scope.txtUTBMSExpId,
                    UTBMS_CON_UCODE_SET_ID: $scope.txtUTBMSConId,
                    URL: $scope.txtUrl,
                    internalURL: $scope.txtInternalUrl,
                    empId: EmployeeId,
                    // Added Legal Data Analytics-- Manika
                    enableLegalDataAnalytics: $scope.rbEnableLegalDataAnalytics,
                    legalDataAnalyticsUsageRate: $scope.txtLegalDataAnalyticsUsageRate
                },
                dataType: "json",
                async: false,
                success: function (result) {
                    //bootbox.alert({
                    //    message: $scope.Labels.SuccessMsgSaved, title: "Success"
                    //});
                    showLssNotification('', $scope.Labels.SuccessMsgSaved, 'success');
                    enableLegalDataAnalyticsUsageRate = $scope.txtLegalDataAnalyticsUsageRate;
                },
                error: function (result) {
                }
            });
        }
    };

    $scope.OnChangeEnableLegalDataAnalytics = function (enableLegalDataAnalytics) {
        if (enableLegalDataAnalytics == 'Y') {
            $scope.txtLegalDataAnalyticsUsageRate = enableLegalDataAnalyticsUsageRate;
            $scope.disableEnabletxtLegalDataAnalyticsUsageRate = false;
        }
        else if (enableLegalDataAnalytics == 'N') {
            $scope.txtLegalDataAnalyticsUsageRate = 0;
            $scope.disableEnabletxtLegalDataAnalyticsUsageRate = true;
        }
    }
}]);
