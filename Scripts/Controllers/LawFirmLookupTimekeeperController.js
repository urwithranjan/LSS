lssMvcApp.controllerProvider.register("LawFirmLookupTimekeeperCtrl", ['$scope', 'commonLssService', function ($scope, commonLssService) {
    updateTokens();
    $scope.$on("fieldSettingsLoaded", function (e, labels) {
        commonLssService.setTitle("Lawfirm Lookup Timekeeper");
        //$scope.Labels = GetScreenLocalizationLabels("LawFirmTimeKeeper");
        $scope.Labels = commonLssService.getCurrentLabels();

        $scope.Open = function (fromParent, dataItem) {
            if (fromParent) {
                $scope.timekeeperGrid = $('#timekeeperGrid').kendoGrid(
                    {
                        dataSource: {
                            type: "json",
                            transport: {
                                read: {
                                    url: getLkUpTKDetailAPI,
                                    data: {
                                        iEnvId: localStorageService.get("userProfileData").EnvId,
                                        sOfficeId: dataItem.officeId,
                                        sTKCatCd: dataItem.tkCatCd,
                                    }
                                }
                            },
                            pageSize: 10,
                        },
                        dataBound: function (e) {
                            commonLssService.CheckGrid('LSS Timekeeper Detail Grid Export', 'timekeeperGrid');
                            var rows = this.items();
                            $(rows).each(function () {
                                var index = $(this).index() + 1;
                                var rowLabel = $(this).find(".row-number");
                                $(rowLabel).html(index);
                            });
                        },
                        pageable: { refresh: true },
                        columns: [{
                            field: "rowNumber",
                            title: "#",
                            template: "<span class='row-number'></span>"
                        }, {
                            field: "DivisionName",
                            title: $scope.Labels.grdDivision
                        }, {
                            field: "OfficeName",
                            title: $scope.Labels.grdDivisionOffice,
                            minScreenWidth: mobileWidth
                        }, {
                            field: "LineOfBusinessCd",
                            title: $scope.Labels.grdLOBCd,
                            minScreenWidth: tabletWidth
                        }, {
                            field: "EmpName",
                            title: $scope.Labels.grdEmployeeName,
                            minScreenWidth: tabletWidth
                        }, {
                            field: "TKInitials",
                            title: $scope.Labels.grdTKInitials,
                            minScreenWidth: tabletWidth
                        }, {
                            field: "HourlyRate",
                            title: $scope.Labels.grdHourlyRate,                          
                            attributes: { "class": "textalignright" }, headerAttributes: { "class": "textalignright"},
                            minScreenWidth: tabletWidth,
                            format:"{0:n2}"
                        }, {
                            field: "EffectiveDate",
                            title: $scope.Labels.grdEffectiveDate,
                            template: "#= kendo.toString(kendo.parseDate(EffectiveDate, 'yyyy-MM-dd'), 'yyyy/MM/dd' ) #",
                            minScreenWidth: tabletWidth
                        }]
                    }
                ).data("kendoGrid");
            }
        };

        angular.element(document).ready(function () {
            var url = window.location.hash;
            if (url.indexOf("Tools/LawFirmLookup") > -1) {
                $scope.Open(false, false);
            }
        });

    });

}]);