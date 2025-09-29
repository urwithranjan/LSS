lssMvcApp.controllerProvider.register("PaneLineItemHistoryCtrl", ['$scope', '$sce', '$timeout', '$http', 'commonLssService', function ($scope, $sce, $timeout, $http, commonLssService) {
    updateTokens();

    commonLssService.setTitle("Panel Line Item History");
    $scope.$on("$locationChangeStart", function (event) {
        if (typeof ($scope.frmPaneLineItemHistory) != 'undefined')
            confirmLeavePage(event, $scope.frmPaneLineItemHistory.$dirty, commonLssService.getTarget())
    });

    //var url = window.location.hash;
    //var Querystring = url.substring(url.lastIndexOf('/') + 1);
    var params = commonLssService.getPopupParameters();

    if (params !== undefined) {
        var InvoiceId = params.InvoiceId;
        var PanelLineItemSeq = params.PanelLineItemSeq;
    }
    $scope.TitleInformation = InvoiceId + "." + PanelLineItemSeq;
    //$('#layoutHeader').hide(); //Hide the layout header.
    //$('#layoutFooter').hide(); //Hide the layout footer.
    $scope.Labels = commonLssService.getCurrentLabels();
    $scope.PanelLineItemHistoryGridOptions = jQuery.extend({}, commonLssService.lssGridConfig('LSS Panel Line Item Grid Export', 'PanelLineItemHistoryGrid'));
    $scope.PanelLineItemHistoryGridOptions.dataSource = new kendo.data.DataSource({
        type: "json",
        transport: {
            read: function (options) {
                $.ajax({
                    url: GetPanelLineItemHistory,
                    data: {
                        envId: localStorageService.get("userProfileData").EnvId,
                        InvoiceId: InvoiceId,
                        lineitemSeq: PanelLineItemSeq,
                    },
                    dataType: "json",
                    cache: false,
                    success: function (result) {
                        if (result === null)
                            result = [];
                        options.success(result);
                    },
                    error: function (result) {

                    }
                });
            }
        },
        pageSize: $scope.PanelLineItemHistoryGridOptions.pageable.pageSize,
        schema: {
            model: {
                fields: {
                    SubmissionSeq: {
                        type: "number"
                    },
                    TimekeeperInitial: {
                        type: "string"
                    },
                    Narrative: {
                        type: "string"
                    },
                    Units: {
                        type: "number"
                    },
                    Rate: {
                        type: "number"
                    },
                    Description: {
                        type: "string"
                    },
                    PrimaryInd: {
                        type: "string"
                    }
                }
            }
        }
    });


    $scope.PanelLineItemHistoryGridOptions.columns = [
   {
       field: "SubmissionSeq", title: $scope.Labels.Sequence, filterable: false
   },
   {
       field: "TimekeeperInitial", title: $scope.Labels.Initials, filterable: false
   },
   {
       field: "Narrative", title: $scope.Labels.Narrative, filterable: false
   },
   {
       field: "Units", title: $scope.Labels.Unit, filterable: false, minScreenWidth: mobileWidth
   },
    {
        field: "Rate", title: $scope.Labels.Rate, filterable: false
    },
    {
        field: "Description", title: $scope.Labels.Violation, filterable: false, encoded: false, minScreenWidth: mobileWidth
    },
    {
        field: "PrimaryInd", title: $scope.Labels.Primary, filterable: false, encoded: false, minScreenWidth: mobileWidth
    }];


}]);
