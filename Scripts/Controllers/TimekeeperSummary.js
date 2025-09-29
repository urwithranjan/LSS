var profileData = localStorageService.get("userProfileData");

lssMvcApp.controllerProvider.register("TimekeeperSummaryCtrl", ['$scope', '$controller', '$parse', 'commonLssService', function ($scope, $controller, $parse, commonLssService) {
    updateTokens();
    $scope.completename = localStorageService.get("userProfileData").LastName + "," + localStorageService.get("userProfileData").FirstName;

    $scope.Labels = commonLssService.getCurrentLabels();

    commonLssService.setTitle("Litigation Scan");
    $scope.FirmName = $scope.LawFirmName;
    $scope.FirmOfficeName = $scope.OfficeName;
    $scope.$on("$locationChangeStart", function (event) {
        if (typeof ($scope.frmNotes) != 'undefined')
            confirmLeavePage(event, $scope.frmNotes.$dirty, commonLssService.getTarget())
    });
    $scope.TimekeeperSummaryGridOptions = jQuery.extend({}, commonLssService.lssGridConfig('LSS Timekeeper Summary Grid Export', 'TimekeeperSummaryGrid'));
    $scope.gridData = {
        PageNumber: 1,
        TotalRecordToFetch: $scope.TimekeeperSummaryGridOptions.pageable.pageSize
    };
    $("#TimekeeperSummaryGrid").kendoGrid({
        dataSource: {
            transport: {
                read: function(options)
                {
                    $.ajax({
                        url: GetTimekeeperSummaryAPI,
                        data: {
                            envid: profileData.EnvId,
                            matterId: parseInt($scope.MatterId)
                        },
                        success: function (result) {                            
                            if (result !== null) {
                            
                                kendo.ui.progress($("#TKS"), false);
                                options.success(result);
                            }

                        },
                        error: function (result) {
                            kendo.ui.progress($("#TKS"), false);
                        }
                    });
                }
            },
            pageSize: $scope.TimekeeperSummaryGridOptions.pageable.pageSize
        },
        sortable: $scope.TimekeeperSummaryGridOptions.sortable,
        pageable: $scope.TimekeeperSummaryGridOptions.pageable,
        resizable: $scope.TimekeeperSummaryGridOptions.resizable,
        columnMenu: $scope.TimekeeperSummaryGridOptions.columnMenu,
        selectable: $scope.TimekeeperSummaryGridOptions.selectable,
        scrollable: $scope.TimekeeperSummaryGridOptions.scrollable,
        groupable: true,
        reorderable: $scope.TimekeeperSummaryGridOptions.reorderable,
        filterable: $scope.TimekeeperSummaryGridOptions.filterable,
        columnMenuInit: $scope.TimekeeperSummaryGridOptions.columnMenuInit,
        dataBound: function (e) {

            commonLssService.CheckGrid('LSS Timekeeper Summary Grid Export', 'TimekeeperSummaryGrid');

        },
        columns: [{            
            field: "TimekeeperInitial",
            title: "Timekeeper Initial",
            attributes: {
                "title":"#= TimekeeperName#"
            }
        }, {
            field: "TimekeeperCategory",
            title: "Timekeeper Category"
            
        }, {
            field: "TotalSubmittedUnits",
            title: "Total Submitted Units",
            template: '<div style="text-align:right;">#= kendo.toString(TotalSubmittedUnits, "n") #</div>'
        },
        {
            field: "TotalSubmittedAmount",
            title: "Total Submitted Amt",
            template: '<div style="text-align:right;">#= kendo.toString(TotalSubmittedAmount, "n") #</div>'
        }, {
            field: "TotalApprovedUnits",
            title: "Total Approved Units",
            template: '<div style="text-align:right;">#= kendo.toString(TotalApprovedUnits, "n") #</div>'
        }, {
            field: "TotalApprovedAmount",
            title: "Total Approved Amt",
            template: '<div style="text-align:right;">#= kendo.toString(TotalApprovedAmount, "n") #</div>'
        }
        , {
            field: "Reductions",
            title: "Reductions",
            width:"105px",
            template: '<div style="text-align:right;">#= kendo.toString(Reductions, "n") #</div>'
        }
        , {
            field: "MinTaskPerformedDate",
            title: "Min Task Date",
            width: "120px",
            template: '<div>#= kendo.toString(new Date(MinTaskPerformedDate), "MM/dd/yyyy") #</div>'
        }
        , {
            field: "MaxTaskPerformedDate",
            title: "Max Task Date",
            width: "120px",
            template: '<div>#= kendo.toString(new Date(MaxTaskPerformedDate), "MM/dd/yyyy" ) #</div>'
        }]
    });
 }]); //End of Timekeeper Summary controller
