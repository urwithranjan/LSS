lssMvcApp.controllerProvider.register("PaneLineItemExcHrsCtrl", ['$scope', '$sce', '$timeout', '$http', 'commonLssService', function ($scope, $sce, $timeout, $http, commonLssService) {
    updateTokens();
    commonLssService.setTitle("Excess hours Invoice Details");
    var params = commonLssService.getPopupParameters();
    var InvoiceId;
    var Tkcode;
    var Taskdate;
    $scope.TotalUnits = 0;
    if (params !== undefined) {
        InvoiceId = params.InvoiceId;
        Tkcode = params.tkCode;
        Taskdate = params.chargeDate;
    }

    $scope.Labels = commonLssService.getCurrentLabels();
    $scope.PanelLineItemExcessHoursGridOptions = jQuery.extend({}, commonLssService.lssGridConfig('LSS Panel Line Item Grid Export', 'PanelLineItemExcessHoursGrid'));
    $scope.PanelLineItemExcessHoursGridOptions.dataSource = new kendo.data.DataSource({
        type: "json",
        transport: {
            read: function (options) {
                $.ajax({
                    url: GetExcHrsInvoiceDetails,
                    data: {
                        EnvId: localStorageService.get("userProfileData").EnvId,
                        invoiceId: InvoiceId,
                        tkCode: Tkcode,
                        chargeDate: Taskdate
                    },
                    dataType: "json",
                    cache: false,
                    success: function (result) {
                        if (result === null)
                            result = [];
                        else {
                            var tUnits = 0;
                            $.grep(result, function (obj) {
                                tUnits = tUnits + obj.Units;
                            });
                            $scope.TotalUnits = tUnits;
                        }
                        options.success(result);
                    },
                    error: function (result) {

                    }
                });
            }
        },
        pageSize: $scope.PanelLineItemExcessHoursGridOptions.pageable.pageSize,
        schema: {
            model: {
                fields: {
                    FirmInvNumber: {
                        type: "string"
                    },
                    InvoiceId: {
                        type: "number"
                    },
                    MatterId: {
                        type: "string"
                    },
                    Phase: {
                        type: "string"
                    },
                    Units: {
                        type: "number"
                    }
                }
            }
        }
    });


    $scope.PanelLineItemExcessHoursGridOptions.columns = [
   {
       field: "FirmInvNumber", title: $scope.Labels.FirmInvNumber, filterable: false
   },
   {
       field: "InvoiceId", title: $scope.Labels.InvoiceId, filterable: false
   },
   {
       field: "MatterId", title: $scope.Labels.MatterId, filterable: false
   },
   {
       field: "Phase", title: $scope.Labels.Phase, filterable: false, minScreenWidth: mobileWidth, footerTemplate: "<span class='liTotal'>Total </span>"
   },
    {
        field: "Units", title: $scope.Labels.Units, filterable: false, footerTemplate: function (record) {
            var footerstring = "";
            footerstring = "<span class='liTotalVal'>" + kendo.toString($scope.TotalUnits) + "</span>";
            return footerstring;
        },
    }];


}]);