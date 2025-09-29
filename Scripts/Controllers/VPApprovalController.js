lssMvcApp.controllerProvider.register("VPApprovalCtrl", ['$scope', 'commonLssService', 'lssAPIFactory', function ($scope, commonLssService, lssAPIFactory) {

    updateTokens();

        commonLssService.setTitle("VP Approval");

        var params = commonLssService.getPopupParameters();

        var Type = params.Type;//Ids.split(",")[1];
        var Role = params.Role;//Ids.split(",")[2];

        $scope.Labels = commonLssService.getCurrentLabels();

        $scope.btnSaveClick = function ($event) {

            if ($scope.validator.validate()) {

                var Result = localStorageService.get("AssignedLawFirmDatatemp");
                localStorageService.add("VPPopUpCancelClick", "False");
                Result.VPApproverID = $("#cboPacketType").data("kendoComboBox").value();
                Result.VPApprovalDate = kendo.toString($("#dtApprovalDate").data("kendoDatePicker").value(), "MM/dd/yyyy");
                localStorageService.add("AssignedLawFirmData", Result);

                //var dialogWindow = window.parent.$('#dlgVPApproval').data("kendoWindow");
                //if (typeof (dialogWindow) != 'undefined' && dialogWindow)
                //    dialogWindow.close();
                $($event.currentTarget).closest("[data-role=window]").data("kendoWindow").close();
            }

        };

        $scope.btnCancelClick = function ($event) {

            localStorageService.add("VPPopUpCancelClick", "True");

            $($event.currentTarget).closest("[data-role=window]").data("kendoWindow").close();
        };


        $scope.VPApproverSource = new kendo.data.DataSource({
            transport: {
                read: function (options) {
                    $.ajax({
                        url: getLawyerVPApproversAPI,
                        data: { iEnvId: localStorageService.get("userProfileData").EnvId },
                        dataType: "json",
                        async: false,
                        cache: false,
                        success: function (result) {                            
                            options.success(result);
                        },
                        error: function (result) {
                            options.error(result);
                        }
                    });
                }
            }
        });


        $scope.validator = $("#frmVPApproval").kendoValidator({
            rules: {
                ddlVPApprovalvalidation: function (input) {
                    if (input.is("[name='cboPacketType']") && ($("#cboPacketType").data("kendoComboBox").value().length == 0)) {
                            return false;
                        }

                        return true;
                },
                dtmVPApprovalDateRequiredvalidation: function (input) {

                    if (input.is("[name='dtApprovalDate']")) {
                    }

                    if (input.is("[name='dtApprovalDate']") && (!angular.isDate($("#dtApprovalDate").data("kendoDatePicker").value()))) {
                        return false;
                    }

                    return true;
                },

                dtmVPApprovalDateCurrentvalidation: function (input) {
                    var currentDate = new Date();
                    if (input.is("[name='dtApprovalDate']") && (angular.isDate($("#dtApprovalDate").data("kendoDatePicker").value())) && 
                        (Date.parse($("#dtApprovalDate").data("kendoDatePicker").value()) > Date.parse(new Date(currentDate.getFullYear(),currentDate.getMonth(),currentDate.getDate())))) {
                        return false;
                    }

                    return true;
                },
            },
            messages: {
                ddlVPApprovalvalidation: $scope.Labels.VPSelectionRequiredmsg,
                dtmVPApprovalDateRequiredvalidation: $scope.Labels.VPSelectionRequiredmsg,
                dtmVPApprovalDateCurrentvalidation: $scope.Labels.VPApprovalDateValmsg,
            }

        }).data("kendoValidator");

}]);