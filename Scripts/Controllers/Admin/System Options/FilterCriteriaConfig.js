lssMvcApp.controllerProvider.register("FilterCriteriaConfigCtrl", ['$scope', 'commonLssService', '$http', '$timeout', '$state', function ($scope, commonLssService, $http, $timeout, $state) {
    updateTokens();
    $scope.$on("fieldSettingsLoaded", function (e, labels) {
     
    commonLssService.setTitle("Filter Criteria");

    var Env = localStorageService.get("userProfileData").EnvId;
    $scope.Label = commonLssService.getCurrentLabels();
    var FirstName = "", LastName = "", Phase = "";

    $scope.sourcePhase = [{ PhaseText: "Analysis (ANA)", PhaseValue: "ANA" },
                         { PhaseText: "Resolution (RES)", PhaseValue: "RES" },
                         { PhaseText: "Reconsideration (RCO)", PhaseValue: "RCO" },
                         { PhaseText: "Finalization (FIN)", PhaseValue: "FIN" },
                         { PhaseText: "QA Review (RVW)", PhaseValue: "RVW" },
                         { PhaseText: "QA Review Non Panel (RVN)", PhaseValue: "RVN" },
                         { PhaseText: "Invoice recap report Invoices (RPT)", PhaseValue: "RPT" },
                         { PhaseText: "In Reconsideration (IRE)", PhaseValue: "IRE" },
                         { PhaseText: "Matter Maintenance (MNTMAT)", PhaseValue: "MNTMAT" },
                         { PhaseText: "Invoice Maintenance (MNTINV)", PhaseValue: "MNTINV" }
    ];



    $scope.divFilterCriteriaGridOptions = jQuery.extend({}, commonLssService.lssGridConfig('LSS Filter Criteria Configuration Grid Export', 'divFilterCriteriaGrid'));

    $scope.FilterCriteriaSource = new kendo.data.DataSource({
        type: "json",
        transport: {
            read: function (options) {
                $.ajax({
                    url: getempfiltercriteriadataAPI,
                    dataType: "json",
                    data: {
                        envId: Env,
                        FirstName: FirstName,
                        LastName: LastName,
                        Phase: Phase

                    },
                    async: false,
                    cache: false,
                    success: function (result) {
                        options.success(result);
                    },
                    error: function (result, error) {
                        console.log(result);
                    }
                });
            }
        },
        pageSize: $scope.divFilterCriteriaGridOptions.pageable.pageSize,
        schema: {
            model: {
                id: "CriteriaId",
            }
        }
    });

    $scope.divFilterCriteriaGridOptions.dataSource = $scope.FilterCriteriaSource;
    $scope.divFilterCriteriaGridOptions.autobind = true;
    $scope.divFilterCriteriaGridOptions.editable = {
        mode: "inline",
        confirmation: false
    };

    $scope.divFilterCriteriaGridOptions.columns = [
            { field: "CriteriaId", title: " ", hidden: true },
             { command: [{ name: "Delete", text: "", imageClass: "k-icon k-delete", click: deleteitem }], title: "Delete", width: "7%" },
            { field: "EmployeeName", title: $scope.Label.AdminEmployeeName, width: "13%" },
            { field: "Phase", title: $scope.Label.AdminPhase, width: "10%" },
            { field: "Type", title: $scope.Label.AdminType, width: "10%" },
            { field: "CriteriaXML", title: $scope.Label.AdminCriteriaXML, attributes: { style: "height: 101px !important; overflow-y: scroll !important;    display: block;" } }
    ];

    $scope.LoadCLGrid = function () {

        FirstName = $scope.firstname == undefined ? " " : $scope.firstname;
        LastName = $scope.lastname == undefined ? " " : $scope.lastname;

        var PhaseComboBoxValue = $('#phaseComboBox').data('kendoComboBox').value()
        Phase = PhaseComboBoxValue === undefined ? '' : PhaseComboBoxValue;

        $scope.FilterCriteriaSource.read();
        $scope.divFilterCriteriaGrid.setDataSource($scope.FilterCriteriaSource);
        $scope.divFilterCriteriaGrid.dataSource.page(1);
    }

    $scope.ResetSearch = function () {
        $scope.firstname = "";
        $scope.lastname = "";
        $('#phaseComboBox').data('kendoComboBox').value("");
        FirstName = "";
        LastName = "";
        Phase = "";
        $scope.FilterCriteriaSource.read();
        $scope.divFilterCriteriaGrid.setDataSource($scope.FilterCriteriaSource);
        $scope.divFilterCriteriaGrid.dataSource.page(1);
    }


    function deleteitem(e) {
        if (e)
            e.preventDefault();
        var dataItem = this.dataItem($(e.currentTarget).closest("tr"));
        bootbox.dialog({
            message: 'Are you sure you want to delete Criteria for Employee ' + dataItem.EmployeeName + ' ? ',
            title: "Alert",
            buttons: {
                Yes: {
                    label: "Yes",
                    callback: function () {
                        var CriteriaId = dataItem.CriteriaId;
                        $.ajax({
                            url: deletefiltersortcriteriaAPI,
                            data: {
                                iEnvId: Env,
                                CriteriaId: CriteriaId
                            },
                            async: false,
                            cache: false,
                            success: function (result) {
                                var grid = $("#divFilterCriteriaGrid").data("kendoGrid")
                                grid.dataSource.read();
                            },
                            error: function (result) {
                                result;
                            }
                        });
                    }
                },
                No: {
                    label: "No",
                    callback: function () {

                    }
                }
            }
        });

    }
    });
}]);