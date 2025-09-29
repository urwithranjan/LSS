lssMvcApp.controllerProvider.register("LitPopUpController", ['$scope', '$controller', '$timeout', '$parse', '$http', 'commonLssService', function ($scope, $controller, $timeout, $parse, $http, commonLssService) {
    updateTokens();

    var profileData = localStorageService.get("userProfileData");

    debugger
    var country = commonLssService.getLetterFormatState().obj.country;
    var stateId = commonLssService.getLetterFormatState().obj.stateId;
    var state = commonLssService.getLetterFormatState().obj.state;
    var county = commonLssService.getLetterFormatState().obj.county;
    var claim_number = commonLssService.getLetterFormatState().obj.claim_number;
    var case_number = commonLssService.getLetterFormatState().obj.case_number;
    var case_name = commonLssService.getLetterFormatState().obj.case_name;

    $scope.countyValue = '';

    $scope.LitPopUpGridOptions = jQuery.extend({}, commonLssService.lssGridConfig('Litigation Cases Grid', 'LitPopUpGrid'));

    //Set Datasource for the Grid 
    $scope.LoadLitPopUpGrid = new kendo.data.DataSource({
        transport: {

            read: function (options) {
                $.ajax({
                    url: GetAllLitigationCountyAPI,
                    data: {
                        envId: localStorageService.get("userProfileData").EnvId,
                        State: stateId
                    },
                    success: function (result) {
                        debugger
                        if (county != "" || county != null) {
                            result.forEach(element => {
                                if (element.county.includes(county)) {
                                    $scope.countyValue = element.prem_court_id;
                                }
                            });

                        }
                        $.ajax({
                            url: InsertfindCaseseAPI,
                            data: {
                                iEmpId: profileData.EmployeeId,
                                envId: profileData.EnvId,
                                country: country,
                                state: state,
                                county: $scope.countyValue,
                                claim_number: claim_number,
                                case_number: case_number,
                                case_name: case_name
                            },

                            async: false,
                            success: function (result1) {
                                debugger
                                result = result1;

                            },
                            error: function (result1) {
                            }
                        });
                        options.success(result);
                    }
                });
            },


        },
        schema: {
            model: {
                id: "HISTORYID",
                fields: {
                }
            }
        },
        pageSize: $scope.LitPopUpGridOptions.pageable.pageSize,
    });


    // Set Grid Column properties
    $scope.LitPopUpGridOptions.columns = [
        {
            field: "caseid", title: "Case Id",
            attributes: { "class": "textalignright" }, headerAttributes: { "class": "textalignright" }
        },
        {
            field: "prem_id", title: "Prem Id"
        },
        {
            field: "filedate", title: "File Date"
        },
        {
            field: "casenumber", title: "Case Number",
            attributes: { "class": "textalignright" }, headerAttributes: { "class": "textalignright" }
        },
        {
            field: "casename", title: "Case Name",
            attributes: { "class": "textalignright" }, headerAttributes: { "class": "textalignright" }
        },
        {
            field: "defendantattorney", title: "Defendant Attorney",
            attributes: { "class": "textalignright" }, headerAttributes: { "class": "textalignright" }
        },
        { field: "plaintiffattorney", title: "Plaintiff Attorney" },
        { field: "judicialofficer", title: "Judicial Officer" },
        { field: "docket_entries", title: "Docket Entries" },
    ];


    // Set Grid Properties
    $scope.LitPopUpGridOptions.dataSource = $scope.LoadLitPopUpGrid;
    $scope.LitPopUpGridOptions.toolbar = false;
    $scope.LitPopUpGridOptions.autoBind = true;
    $scope.LitPopUpGridOptions.editable = false;

    $scope.CancelClick = function () {
        $(".vwpanel").find(".vwpanel-close").trigger("click");
    }

}]);
