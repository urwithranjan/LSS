lssMvcApp.controllerProvider.register("SupportData_PremLitScanCountyCtrl", ['$scope', '$http', '$compile', 'commonLssService', 'lssAPIFactory', function ($scope, $http, $compile, commonLssService, lssAPIFactory) {
    updateTokens();
    commonLssService.setTitle("Support Data");

    var preventAction = false;


    $scope.OldCode = "";

    $scope.gridPremLitScanCounty_Options = jQuery.extend({}, commonLssService.lssGridConfig('LSS ' + $scope.SelectedTable + ' Grid Export', 'gridPremLitScanCounty'));

    $scope.gridPremLitScanCountyDataSource = new kendo.data.DataSource({
        transport: {
            parameterMap: function (options, operation) {
                if (operation !== "read" && options.models) {
                    return { models: kendo.stringify(options.models) };
                }
            },
            read: function (options) {
                var selectedTable = $('#cmbSupportDataTables').data("kendoComboBox").text();
                if (selectedTable !== '') {
                    $.ajax({
                        url: getDDLTemplateDataAPI,
                        data: {
                            strTableName: selectedTable
                        },
                        dataType: "json",
                        async: false,
                        cache: false,
                        success: function (result) {
                            if (result !== null)
                                options.success(result);

                            else {
                                options.error(null);
                                $scope.showGridArea = false;
                                if ($scope.$root.$$phase != '$apply' && $scope.$root.$$phase != '$digest') {
                                    $scope.$apply();
                                }

                            }
                        },
                        error: function (result) {
                            options.error(result);
                            $scope.showGridArea = false;
                            if ($scope.$root.$$phase != '$apply' && $scope.$root.$$phase != '$digest') {
                                $scope.$apply();
                            }

                        }
                    });
                }
            },
            create: function (options) {
                preventAction = false;
                gridDataCreateOrUpdateEvent("I", options);
            },
            update: function (options) {
                preventAction = false;
                gridDataCreateOrUpdateEvent("U", options);
            }
        },
        //batch: true,
        schema: {
            model: {
                id: "Code",
                fields: {
                    Code: { hidden: true },
                    Des: { hidden: false },
                    State: { hidden: false },
                    Country: { hidden: false }

                }
            }
        },
        pageSize: $scope.gridPremLitScanCounty_Options.pageable.pageSize,
        requestStart: function (e) { //prevent grid navigation
            if (preventAction) {
                e.preventDefault();
            }
        }
    });

    $scope.gridPremLitScanCounty_Options.dataSource = $scope.gridPremLitScanCountyDataSource;
    $scope.gridPremLitScanCounty_Options.editable = { mode: "inline", confirmation: false };
    $scope.gridPremLitScanCounty_Options.autoBind = false;
    $scope.gridPremLitScanCounty_Options.cancel = function (e) { preventAction = false; }
    $scope.gridPremLitScanCounty_Options.dataBound = function (e) {
        preventAction = false;
        commonLssService.CheckGrid('LSS ' + $scope.SelectedTable + ' Grid Export', 'gridPremLitScanCounty');
        $scope.Labels.Description = "Description";
    }

    $scope.gridPremLitScanCounty_Options.columns = [
       { field: "Code", title: "County_Name", attributes: { "class": "textalignright" }, hidden: true },
       { field: "Des", title: "County", editor: descEditor },
       { field: "State", title: "State", editor: stateEditor },
       { field: "Country", title: "Country", editor: countryEditor },

       {
           command: [{ name: "edit", text: { edit: " ", cancel: " ", update: " " } }, { text: " ", imageClass: "k-icon k-delete", click: gridDataDeleteEvent }], title: " ", width: "100px", menu: false
       }
    ];

    function gridDataCreateOrUpdateEvent(flag, options) {
        var _data = PrepareData(flag, options.data);
        $scope.AlterSupportTableData(flag, _data);
        var grid = $('#gridPremLitScanCounty').data("kendoGrid");
        grid.dataSource.read();
    }

    function gridDataDeleteEvent(e) {
        var dataItem = this.dataItem($(e.currentTarget).closest("tr"));
        var deleteData = PrepareData("D", dataItem);
        var deleteMessage = $scope.SelectedTable + ": " + dataItem.Des;
        $scope.gridDataDelete(e, deleteData, deleteMessage);
    }

    function PrepareData(alterFlag, dataItem) {
        var sData = "";
        if (alterFlag === "I") {
            sData = 0 + "##" + dataItem.Des;
        }
        else if (alterFlag === "U") {

            sData = dataItem.Id + '##' + dataItem.Des;
        }
        else if (alterFlag === "D") {

            sData = dataItem.Id + '##' + dataItem.Des;
        }

        return sData;
    }

    //--------------- START - edit templates ----------------------


    function stateEditor(container, options) {
        $('<input id="State" class="k-textbox" required="required" disabled type="Text" name="' + options.field + '"/>')
        .appendTo(container);

    }

    function countryEditor(container, options) {
        $('<input id="Country" class="k-textbox" required="required" disabled type="Text" name="' + options.field + '"/>')
        .appendTo(container);
    }


    function descEditor(container, options) {

     var   county = options.model.Des;
     var   Statename = options.model.StateId;

        $('<input id="Desc" name="' + options.field + '"  required validationMessage="Premontion litigation county is required"/>')
                .appendTo(container)
                    .kendoDropDownList({
                        autoBind: true,
                        dataTextField: "county",
                        dataValueField: "Prem_LitScan_County_id",
                        dataSource: {
                            transport: {
                                read: function (options) {
                                    $.ajax({
                                        url: GetAllLitigationCountyAPI,
                                        data: {
                                            envId: localStorageService.get("userProfileData").EnvId,
                                            State: Statename
                                        },
                                        dataType: "json",
                                        success: function (result) {
                                            if (result !== null) {
                                                options.success(result);
                                            }
                                            else
                                                options.error(null);
                                        },
                                        error: function (result) {
                                            options.error(result);
                                        }
                                    });
                                }
                            }
                        },
                        dataBound: function (e) {
            setTimeout(function () {
                $('#Desc').data('kendoDropDownList').select(function (dataItem) {
                    return dataItem.county === county;
                });
                if ($('#Desc').data('kendoDropDownList').select() === -1) { //check whether any item is selected
                    $('#Desc').data('kendoDropDownList').select(0);
                }
            });
           
        }
                    });
    }
    //--------------- END - edit templates ----------------------

}]);