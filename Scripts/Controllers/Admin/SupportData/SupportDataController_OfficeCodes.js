lssMvcApp.controllerProvider.register("SupportData_OfficeCodesCtrl", ['$scope', '$http', '$compile', 'commonLssService', 'lssAPIFactory', function ($scope, $http, $compile, commonLssService, lssAPIFactory) {
    updateTokens();

    commonLssService.setTitle("Support Data");

    var preventAction = false;


    $scope.OldCode = "";

    $scope.gridOFFICE_CODES_Options = jQuery.extend({}, commonLssService.lssGridConfig('LSS ' + $scope.SelectedTable + ' Grid Export', ('grid' + $scope.SelectedTable)));

    $scope.gridOfficeCodes_DataSource = new kendo.data.DataSource({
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
                        url: getOfficeCodesDataAPI,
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
                id: "OFFICE_CD",
                fields: {
                    OFFICE_CD: {
                        validation: {
                            required: {
                                message: $scope.Labels.InputValidationMessage
                            }
                        }
                    },
                    COMPANY_TYPE_CD: {
                        defaultValue: {
                            text: "Division", value: "D"
                        }
                    },
                    REGION_CD: {
                        defaultValue: {
                            text: "", value: ""
                        }
                    }
                }
            }
        },
        pageSize: $scope.gridOFFICE_CODES_Options.pageable.pageSize,
        requestStart: function (e) { //prevent grid navigation
            if (preventAction) {
                e.preventDefault();
            }
        }
    });

    $scope.gridOFFICE_CODES_Options.dataSource = $scope.gridOfficeCodes_DataSource;
    $scope.gridOFFICE_CODES_Options.editable = { mode: "inline", confirmation: false };
    $scope.gridOFFICE_CODES_Options.autoBind = false;
    $scope.gridOFFICE_CODES_Options.toolbar = [{ name: "create", text: "", imageClass: "fa fa-plus-circle fa-2x fade1" }];
    $scope.gridOFFICE_CODES_Options.edit = function (e) {
        preventAction = true;
        if (e.model.isNew() == true) {
            $("#code").prop("disabled", false);
        }
    }
    $scope.gridOFFICE_CODES_Options.cancel = function (e) { preventAction = false; }
    $scope.gridOFFICE_CODES_Options.dataBound = function (e) { preventAction = false; commonLssService.CheckGrid('LSS ' + $scope.SelectedTable + ' Grid Export', ('grid' + $scope.SelectedTable)); }

    $scope.gridOFFICE_CODES_Options.columns = [
       { field: "OFFICE_CD", title: $scope.Labels.Code, editor: CodeEditor },
       { field: "COMPANY_TYPE_CD", title: $scope.Labels.CompanyTypeCode, editor: CompanyTypeCodeEditor },
       { field: "REGION_CD", title: $scope.Labels.RegionCode, editor: RegionCodesListEditor },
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
        var deleteMessage = $scope.SelectedTable + ": " + dataItem.OFFICE_CD;
        $scope.gridDataDelete(e, deleteData, deleteMessage);
    }

    function PrepareData(alterFlag, dataItem) {
        var sData = "";
        if (alterFlag === "I") {
            sData = dataItem.OFFICE_CD + "##" + dataItem.COMPANY_TYPE_CD.value + '##' + dataItem.REGION_CD.RegionCode;
        }
        else if (alterFlag === "U") {
            sData = dataItem.OFFICE_CD + "##" + dataItem.COMPANY_TYPE_CD + '##' + dataItem.REGION_CD;
        }
        else if (alterFlag === "D") {
            sData = dataItem.OFFICE_CD + "##########" + "0";
        }

        return sData;
    }

    //--------------- START - edit templates ----------------------

    $scope.CompanyTypeCode = [{ text: "Lawfirm", value: "L" },
        { text: "Division", value: "D" }]

    $scope.RegionCodesList = {
        transport: {
            read: function (options) {
                $.ajax({
                    url: getRegionCodesAPI,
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

    function CodeEditor(container, options) {
        $('<input id="code" class="k-textbox" required="required" disabled type="Text" name="' + options.field + '"/>')
        .appendTo(container);
    }

    function CompanyTypeCodeEditor(container, options) {
        var valueToSelect = options.model.COMPANY_TYPE_CD.value;
        $('<input id="ddCompanyTypeCode" name="' + options.field + '"/>')
                        .appendTo(container)
                            .kendoDropDownList({
                                autoBind: true,
                                dataTextField: "text",
                                dataValueField: "value",
                                dataSource: $scope.CompanyTypeCode,
                                dataBound: function (e) {
                                    setTimeout(function () {
                                        $('#ddCompanyTypeCode').data('kendoDropDownList').select(function (dataItem) {
                                            return dataItem.value === valueToSelect;
                                        });
                                    });
                                }
                            })
    }

    function RegionCodesListEditor(container, options) {
        var valueToSelect = options.model.REGION_CD.value;
        $('<input id="ddRegionCode" name="' + options.field + '"/>')
                    .appendTo(container)
                        .kendoDropDownList({
                            autoBind: true,
                            dataTextField: "RegionCode",
                            dataValueField: "RegionCode",
                            dataSource: $scope.RegionCodesList,
                            dataBound: function (e) {
                                setTimeout(function () {
                                    $('#ddRegionCode').data('kendoDropDownList').select(function (dataItem) {
                                        return dataItem.RegionCode === valueToSelect;
                                    });
                                });
                            }
                        });
    }
    //--------------- END - edit templates ----------------------

}]);