lssMvcApp.controllerProvider.register("SupportData_JurisdictionTypeCtrl", ['$scope', '$http', '$compile', 'commonLssService', 'lssAPIFactory', function ($scope, $http, $compile, commonLssService, lssAPIFactory) {
    updateTokens();

    commonLssService.setTitle("Support Data");

    var preventAction = false;

    $scope.OldCode = "";

    $scope.gridJURISDICTION_TYPE_CODES_Options = jQuery.extend({}, commonLssService.lssGridConfig('LSS ' + $scope.SelectedTable + ' Grid Export', ('grid' + $scope.SelectedTable)));

    $scope.gridJurisdictionType_DataSource = new kendo.data.DataSource({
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
                        url: getJurisdictionTypeDataAPI,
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
                id: "CODE",
                fields: {
                    CODE: {
                        validation: {
                            required: {
                                message: $scope.Labels.InputValidationMessage
                            }
                        }
                    },
                    DESCRIPTION: { nullable: false },
                    COUNTRY_CD: {
                        nullable: false
                    },
                    LICENSING_ENTITY: {
                        defaultValue: {
                            text: "OFF", value: "0"
                        }
                    }
                }
            }
        },
        pageSize: $scope.gridJURISDICTION_TYPE_CODES_Options.pageable.pageSize,
        requestStart: function (e) { //prevent grid navigation
            if (preventAction) {
                e.preventDefault();
            }
        }
    });

    $scope.gridJURISDICTION_TYPE_CODES_Options.dataSource = $scope.gridJurisdictionType_DataSource;
    $scope.gridJURISDICTION_TYPE_CODES_Options.editable = { mode: "inline", confirmation: false };
    $scope.gridJURISDICTION_TYPE_CODES_Options.autoBind = false;
    $scope.gridJURISDICTION_TYPE_CODES_Options.toolbar = [{ name: "create", text: "", imageClass: "fa fa-plus-circle fa-2x fade1" }];
    $scope.gridJURISDICTION_TYPE_CODES_Options.edit = function (e) {
        preventAction = true;
        if (e.model.isNew() == false) {
            $scope.OldCode = e.model.CODE;
        }
    }
    $scope.gridJURISDICTION_TYPE_CODES_Options.cancel = function (e) { preventAction = false; }
    $scope.gridJURISDICTION_TYPE_CODES_Options.dataBound = function (e) { preventAction = false; commonLssService.CheckGrid('LSS ' + $scope.SelectedTable + ' Grid Export', ('grid' + $scope.SelectedTable)); }

    $scope.gridJURISDICTION_TYPE_CODES_Options.columns = [
       { field: "CODE", title: $scope.Labels.Code },
       { field: "DESCRIPTION", title: $scope.Labels.Description },
       { field: "COUNTRY_CD", title: $scope.Labels.CountryCode, editor: CountriesListEditor },
       { field: "LICENSING_ENTITY", title: $scope.Labels.LicensingEntity, editor: LicensingEntityEditor },
       {
           command: [{ name: "edit", text: { edit: " ", cancel: " ", update: " " } }, { text: " ", imageClass: "k-icon k-delete", click: gridDataDeleteEvent }], title: " ", width: "100px", menu: false
       }
    ];

    function gridDataCreateOrUpdateEvent(flag, options) {
        var _data = PrepareData(flag, options.data);
        $scope.AlterSupportTableData(flag, _data);
        var gridName = '#grid' + $scope.SelectedTable;
        var grid = $(gridName).data("kendoGrid");
        grid.dataSource.read();
    }

    function gridDataDeleteEvent(e) {
        var dataItem = this.dataItem($(e.currentTarget).closest("tr"));
        var deleteData = PrepareData("D", dataItem);
        var deleteMessage = $scope.SelectedTable + ": " + dataItem.CODE;
        $scope.gridDataDelete(e, deleteData, deleteMessage);
    }

    function PrepareData(alterFlag, dataItem) {
        var sData = "";
        if (alterFlag === "I") {
            sData = dataItem.CODE + "##" + dataItem.DESCRIPTION + '##' + dataItem.COUNTRY_CD + "##" + dataItem.LICENSING_ENTITY.value.trim();
        }
        else if (alterFlag === "U") {
            sData = $scope.OldCode + "##" + dataItem.CODE + "##" + dataItem.DESCRIPTION + '##' + dataItem.COUNTRY_CD + "##" + dataItem.LICENSING_ENTITY.trim();
        }
        else if (alterFlag === "D") {
            sData = dataItem.CODE + "######";
        }

        return sData;
    }

    //--------------- START - edit templates ----------------------

    $scope.LicensingEntityStatus = [{ text: "OFF", value: "0" },
    { text: "ON", value: "1" }]

    $scope.CountriesList = {
        transport: {
            read: function (options) {
                $.ajax({
                    url: getCountriesListAPI,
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
    };

    function CountriesListEditor(container, options) {
        var countryCd = options.model.COUNTRY_CD;
        $('<input id="ddStatusCode" name="' + options.field + '"/>')
                    .appendTo(container)
                        .kendoDropDownList({
                            autoBind: true,
                            dataTextField: "CountryName",
                            dataValueField: "CountryCode",
                            dataSource: $scope.CountriesList,
                            dataBound: function (e) {
                                setTimeout(function () {
                                    $('#ddStatusCode').data('kendoDropDownList').select(function (dataItem) {
                                        return dataItem.CountryCode === countryCd;
                                    });
                                });
                            }
                        });
    }

    function LicensingEntityEditor(container, options) {
        var licensingEntity = options.model.LICENSING_ENTITY;
        $('<input id="ddLECode" name="' + options.field + '"/>')
                    .appendTo(container)
                        .kendoDropDownList({
                            autoBind: true,
                            dataTextField: "text",
                            dataValueField: "value",
                            dataSource: $scope.LicensingEntityStatus,
                            dataBound: function (e) {
                                setTimeout(function () {
                                    $('#ddLECode').data('kendoDropDownList').select(function (dataItem) {
                                        return dataItem.value === licensingEntity;
                                    });
                                });
                            }
                        });
    }

    //--------------- END - edit templates ----------------------
}]);