
lssMvcApp.controllerProvider.register("DuplicateExpenseCtrl", ['$scope', 'commonLssService', function ($scope, commonLssService) {
    updateTokens();
    commonLssService.setTitle("Duplicate Expense");

    $scope.Labels = commonLssService.getCurrentLabels();
    $scope.RequiredFields = GetScreenRequiredFieldsLabels("ThirdPartyExpense");
    $scope.DupInvDetailsOptions = jQuery.extend({}, commonLssService.lssGridConfig('LSS Duplicate Invoice Grid Export', 'DupInvDetails'));
    $scope.PreventDoubleclick = 'Y';

    $scope.Open = function (tpeBinfo) {
        $scope.TPEBasicInfo = tpeBinfo;


        var TPEDuplicateValidator = $("#TPEDuplicate").kendoValidator({
            rules: {
                DuplicateNoteRule: function (input) {
                    var dupNotesVal = $('#dupNotes').val();
                    if (input.is("[name=dupNotes]")) {
                        if (typeof dupNotesVal == null || dupNotesVal == "")
                            return false; else return true;
                    }
                    else return true;
                }
            },
            messages: {
                DuplicateNoteRule: $scope.Labels.DuplicateNote,
            }
        }).data("kendoValidator");

        $('#btnDupSave').kendoButton({
            click: function (e) {
                e.preventDefault();
                if (TPEDuplicateValidator.validate() && $scope.PreventDoubleclick == 'Y') {
                    $scope.PreventDoubleclick = 'N';
                    var dupNotesVal = $('#dupNotes').val();

                    $scope.TPEBasicInfo.DuplicateRec = 'Y';
                    $scope.TPEBasicInfo.Notes = dupNotesVal;
                    localStorageService.add("AllowDuplicateSubmission", "Y");
                    $scope.$emit('duplicate-assigned', $scope.TPEBasicInfo);
                }
            }
        });

        $scope.DupInvDetailsDataSource = new kendo.data.DataSource({
            type: "json",
            transport: {
                read: function (options) {
                    $.ajax({
                        url: getDuplicateTPEAPI,
                        data: {
                            iEnvId: localStorageService.get("userProfileData").EnvId,
                            iMatterId: tpeBinfo.MatterId,
                            iVendorId: tpeBinfo.VendorId,
                            dInvoicAmt: tpeBinfo.InvoiceAmount,
                            sVendorInvNum: tpeBinfo.VendorInvoiceNumber
                        },
                        dataType: "json",
                        success: function (result) {
                            options.success(result);
                        },
                        error: function (result) {
                            options.error(result);
                        }
                    });
                }
            },
            pageSize: $scope.DupInvDetailsOptions.pageable.pageSize,
            schema: {
                model: {
                    fields: {
                        VendorName: { type: "string" },
                        MatterName: { type: "string" },
                        InvoiceDate: { type: "string" },
                        InvoiceAmount: { type: "string" },
                        VendorInvoiceNumber: { type: "string" },
                        Description: { type: "string" },
                        Notes: { type: "string" }
                    }
                }
            }
        });
        $scope.DupInvGrid = $("#DupInvDetails").data("kendoGrid");
        $scope.DupInvGrid.setDataSource($scope.DupInvDetailsDataSource);
    }

    $scope.DupInvDetailsOptions.autoBind = true;
    $scope.DupInvDetailsOptions.columns = [
        { field: "VendorName", title: $scope.Labels.Vendor1 },
        { field: "MatterName", title: $scope.Labels.Matter },
        { field: "InvoiceDate", title: $scope.Labels.InvoiceDate, minScreenWidth: mobileWidth },
        { field: "InvoiceAmount", title: $scope.Labels.InvoiceAmount },
        { field: "VendorInvoiceNumber", title: $scope.Labels.VendorInvoiceNo },
        { field: "Description", title: $scope.Labels.Description2, minScreenWidth: mobileWidth },
        { field: "Notes", title: $scope.Labels.Notes, minScreenWidth: mobileWidth }];
    $scope.DupInvDetailsOptions.dataSource = $scope.DupInvDetailsDataSource;
}]);