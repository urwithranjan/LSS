lssMvcApp.controllerProvider.register("SharePctHistoryCtrl", ['$scope', '$controller', '$timeout', '$parse', '$http', 'commonLssService', function ($scope, $controller, $timeout, $parse, $http, commonLssService) {
    updateTokens();
    
    var Env = localStorageService.get("userProfileData").EnvId;
    var MatterId = localStorageService.get("_matterId");
    var EmployeeId = localStorageService.get("userProfileData").EmployeeId;

    $scope.Labels = commonLssService.getCurrentLabels();
    $scope.SharePctGridOptions = jQuery.extend({}, commonLssService.lssGridConfig('LSS Share Percentage History Grid Export', 'SharePctGrid'));
    
    //Set Datasource for the Grid 
    $scope.LoadSharePctGrid = new kendo.data.DataSource({
        type: "json",

        transport: {

            read: function (options) {
                $.ajax({
                    url: getSharePercentHistoryAPI,
                    dataType: "json",
                    data: {
                        EnvId: Env,
                        MatterId: MatterId
                    },
                    async: true,
                    cache: false,
                    success: function (result) {
                        
                        options.success(result);
                    },
                    error: function (result) {
                    }
                });
            },


        },
        schema: {
            model: {
                id: "OccurrenceID",
                fields: {
                    OccurrenceID: {
                        nullable: false,
                    },
                    ClaimNo: {
                    },
                    SharePCT: {
                        format: "{0:N2}",
                        type: "number"
                    },
                    UpdatedBy: {
                    },
                    UpdatedDTM: {
                        nullable: false,
                        type:"date"
                    },
                   
                }
            }
        },

        pageSize: $scope.SharePctGridOptions.pageable.pageSize,
    });


    // Set Grid Column properties
    $scope.SharePctGridOptions.columns = [
                                     
                                     { field: "OccurrenceID", title: "Occurrence ID", hidden: true, menu: false,
attributes: { "class": "textalignright" }, headerAttributes: { "class": "textalignright"} },
                                     { field: "ClaimNo", title: $scope.Labels.SHPCT_ClaimNo,
attributes: { "class": "textalignright" }, headerAttributes: { "class": "textalignright"} },
                                     { field: "SharePCT", title: $scope.Labels.SHPCT_SharePCT, format: "{0:N2}",
attributes: { "class": "textalignright" }, headerAttributes: { "class": "textalignright"} },
                                     { field: "UpdatedBy", title: $scope.Labels.SHPCT_UpdatedBy, },
        { field: "UpdatedDTM", title: $scope.Labels.SHPCT_UpdatedDTM, template: "#= (UpdatedDTM === null?' ':kendo.toString(kendo.parseDate(UpdatedDTM), 'MM/dd/yyyy'))#" },

    ];


    // Set Grid Properties
    $scope.SharePctGridOptions.dataSource = $scope.LoadSharePctGrid;
    $scope.SharePctGridOptions.toolbar = false;
    $scope.SharePctGridOptions.autoBind = true;
    $scope.SharePctGridOptions.editable = false;
    //getSharePercentHistoryAPI
    $scope.CancelClick = function () {
        $(".vwpanel").find(".vwpanel-close").trigger("click");
    }
}]);