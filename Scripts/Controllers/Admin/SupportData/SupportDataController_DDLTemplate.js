lssMvcApp.controllerProvider.register("SupportData_GridDDLTemplateCtrl", ['$scope', '$http', '$compile', 'commonLssService', 'lssAPIFactory', function ($scope, $http, $compile, commonLssService, lssAPIFactory) {
    updateTokens();

    commonLssService.setTitle("Support Data");

    var preventAction = false;


    $scope.OldCode = "";

    $scope.gridDDLTemplate_Options = jQuery.extend({}, commonLssService.lssGridConfig('LSS ' + $scope.SelectedTable + ' Grid Export', 'gridDDLTemplate'));

    $scope.gridDDLTemplateDataSource = new kendo.data.DataSource({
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
                id: "Id",
                fields: {
                    Id: { hidden: true },
                    Code: {
                        validation: {
                            required: {
                                message: $scope.Labels.InputValidationMessage
                            }
                        }
                    },
                    Des: { hidden: false },
                    Type: { hidden: false }
                }
            }
        },
        pageSize: $scope.gridDDLTemplate_Options.pageable.pageSize,
        requestStart: function (e) { //prevent grid navigation
            if (preventAction) {
                e.preventDefault();
            }
        }
    });

    $scope.gridDDLTemplate_Options.dataSource = $scope.gridDDLTemplateDataSource;
    $scope.gridDDLTemplate_Options.editable = { mode: "inline", confirmation: false };
    $scope.gridDDLTemplate_Options.autoBind = false;
    $scope.gridDDLTemplate_Options.toolbar = [{ name: "create", text: "", imageClass: "fa fa-plus-circle fa-2x fade1" }];
    $scope.gridDDLTemplate_Options.edit = function (e) {
        preventAction = true;
        $scope.OldCode = e.model.Code;

        if (e.model.isNew() == true) {
            if (!($scope.SelectedTable === 'COUNTIES' || $scope.SelectedTable === 'DISTRICTS'))
                $("#code").prop("disabled", false);
        }
        else if (e.model.isNew() == false && !($scope.SelectedTable === 'CASE_TYPE_CODES' ||
                $scope.SelectedTable === 'STATES' || $scope.SelectedTable === 'COUNTIES' || $scope.SelectedTable === 'DISTRICTS')) {
            $("#code").prop("disabled", false);
        }
    }

    $scope.gridDDLTemplate_Options.cancel = function (e) { preventAction = false;}
    $scope.gridDDLTemplate_Options.dataBound = function (e) {
        preventAction = false;
        commonLssService.CheckGrid('LSS ' + $scope.SelectedTable + ' Grid Export', 'gridDDLTemplate');


        $scope.Labels.Description = "Description";

        if ($scope.SelectedTable === "LAW_FIRM_TYPE_CODES")
            $scope.Labels.Type = "Des";
        else if ($scope.SelectedTable === "STATES") {
            $scope.Labels.Type = "Country";
        }
        else if ($scope.SelectedTable === "COUNTIES" || $scope.SelectedTable === "DISTRICTS") {
            $scope.Labels.Type = "State/Prov code";
            if ($scope.SelectedTable === "COUNTIES")
                $scope.Labels.Description = "Name";
        }
        else if ($scope.SelectedTable === "CASE_TYPE_CODES")
            $scope.Labels.Description = "Description";
        else
            $scope.Labels.Description = "Case Type Code";
    }

    $scope.gridDDLTemplate_Options.columns = [
       { field: "Code", title: $scope.Labels.Code, editor: CodeEditor, attributes: { "class": "textalignright" } },
       { field: "Des", title: $scope.Labels.Description, editor: descEditor },
       { field: "Type", title: $scope.Labels.Type, editor: StatusCodeEditor },
       {
           command: [{ name: "edit", text: { edit: " ", cancel: " ", update: " " } }, { text: " ", imageClass: "k-icon k-delete", click: gridDataDeleteEvent }], title: " ", width: "100px", menu: false
       }
    ];

    function gridDataCreateOrUpdateEvent(flag, options) {
        var _data = PrepareData(flag, options.data);
        $scope.AlterSupportTableData(flag, _data);
        var grid = $('#gridDDLTemplate').data("kendoGrid");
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
        var stateCode = "";

        if ($("#ddStatusCode").data("kendoDropDownList") !== null && $("#ddStatusCode").data("kendoDropDownList") !==undefined)
            stateCode = $("#ddStatusCode").data("kendoDropDownList").value();

        if (alterFlag === "I") {
            if ($scope.SelectedTableType === 6) {
                sData = "-1" + "##" + dataItem.Code + "##" + dataItem.Des + '##' + stateCode;
            }
            else if ($scope.SelectedTableType === 5) {
                if ($scope.SelectedTable === "LAW_FIRM_TYPE_CODES" || $scope.SelectedTable === "CASE_TYPE_CODES")
                    sData = dataItem.Code + "##" + dataItem.Des + '##' + stateCode + "##" + $scope.OldCode;
                else
                    sData = "-1" + "##" + dataItem.Des + '##' + stateCode;
            }
            else if ($scope.SelectedTableType === 9) {
                sData = "-1" + "##" + dataItem.Des + '##' + stateCode + '##' + dataItem.Code;
            }
            else
                sData = dataItem.Code + "##" + dataItem.Des + '##' + stateCode + '##' + $scope.OldCode;
        }
        else if (alterFlag === "U") {
            if ($scope.SelectedTableType === 5) {
                if ($scope.SelectedTable === "LAW_FIRM_TYPE_CODES" || $scope.SelectedTable === "CASE_TYPE_CODES")
                    sData = dataItem.Code + "##" +dataItem.Des + '##' + stateCode + "##" +$scope.OldCode;
                else
                    sData = dataItem.Code + "##" + dataItem.Des + '##' + stateCode;
            }
            else if ($scope.SelectedTableType === 9) {
                sData = dataItem.Id + "##" + dataItem.Des + '##' +stateCode + '##' +dataItem.Code;
            }
            else
                sData = dataItem.Id + "##" + dataItem.Code + '##' + dataItem.Des + '##' + stateCode;
        }
        else if (alterFlag === "D") {
            if ($scope.SelectedTableType === 6) {
                sData = dataItem.Id + '##' + dataItem.Code + '##' + dataItem.Des + '##' + "0";
            }
            else if ($scope.SelectedTableType === 5) {
                sData = dataItem.Code + '##' + dataItem.Des + '##0';
            }
            else if ($scope.SelectedTableType === 9) {
                sData = dataItem.Id + "##" + dataItem.Des + '##0';
            }
            else
                sData = dataItem.Code + '##' + dataItem.Des + '##' + "0";
        }

        return sData;
    }

    //--------------- START - edit templates ----------------------

    $scope.StatusCode1 = [{ text: "A", value: "A"
    },
            { text: "I", value: "I" }]

    $scope.StatusCode2 = [{ text: "N", value: "N"
    },
        { text: "Y", value: "Y" }]

    $scope.StateList = {
            transport: {
                    read: function (options) {
                $.ajax({
                        url: getStatesListAPI,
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

    $scope.CaseTypeCodeList = {
            transport: {
                read: function (options) {
                $.ajax({
                        url: getCaseTypeCodesListAPI,
                    dataType: "json",
                            success: function (result) {
                            if (result !== null) {
                                result.unshift({ CaseTypeId: "0", CaseTypeCode: "All Case Types" });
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
    function descEditor(container, options) {
        $('<input id="Desc"  required validationMessage="Description is required" class="k-textbox" required="required"  type="Text" name="' + options.field + '"/>')
        .appendTo(container);
    }
    //function StatusCodeEditor(container, options) {
    //    $('<input id="Type"  required validationMessage="Description is required" class="k-textbox" required="required"  type="Text" name="' + options.field + '"/>')
    //    .appendTo(container);
    //}

    function StatusCodeEditor(container, options) {
    
        if ($scope.SelectedTable === 'CASE_TYPE_CODES') {
            var valueToSelect = options.model.Type;
            $('<input id="ddStatusCode" required validationMessage="Description is required" class="k-textbox" required="required"  type="Text" name="' + options.field + '"/>')
                            .appendTo(container)
                                .kendoDropDownList({
                                        autoBind: true,
                                        dataTextField: "text",
                                        dataValueField: "value",
                                        dataSource: $scope.StatusCode1,
                                        dataBound: function (e) {
                                            setTimeout(function () {
                                                $('#ddStatusCode').data('kendoDropDownList').select(function (dataItem) {
                                                    return dataItem.value === valueToSelect;
                                                });
                                                $('<span class="k-invalid-msg" data-for="' + options.field + '"></span>').appendTo(container);
                                            });
                                        }
            });
        }
        else if ($scope.SelectedTable === 'LAW_FIRM_TYPE_CODES') {
            var valueToSelect = options.model.Type;
            $('<input id="ddStatusCode" required validationMessage="Description is required" class="k-textbox" required="required"  type="Text" name="' + options.field + '"/>')
                            .appendTo(container)
                                .kendoDropDownList({
                                        autoBind: true,
                                        dataTextField: "text",
                                        dataValueField: "value",
                                        dataSource: $scope.StatusCode2,
                                        dataBound: function (e) {
                                            setTimeout(function () {
                                                $('#ddStatusCode').data('kendoDropDownList').select(function (dataItem) {
                                                    return dataItem.value === valueToSelect;
                                                });
                                                $('<span class="k-invalid-msg" data-for="' + options.field + '"></span>').appendTo(container);
                                            });
                                        }
            });
        }
        else if ($scope.SelectedTable === 'COUNTIES' || $scope.SelectedTable === 'DISTRICTS') {
            var valueToSelect = options.model.Type;
            $('<input id="ddStatusCode" name="' + options.field + '"/>')
                            .appendTo(container)
                                .kendoDropDownList({
                                        autoBind: true,
                                        dataTextField: "StateName",
                                        dataValueField: "StateId",
                                        dataSource: $scope.StateList,
                                        dataBound: function (e) {
                                            setTimeout(function () {
                                                $('#ddStatusCode').data('kendoDropDownList').select(function (dataItem) {
                                                    return dataItem.StateCode === valueToSelect;
                                                });
                                            });
                                        }
            });
        }
        else if ($scope.SelectedTable === 'STATES') {
            var valueToSelect = options.model.Type;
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
                                                    return dataItem.CountryCode === valueToSelect;
                                                });
                                            });
                                        }
            });
        }
        else if ($scope.SelectedTable === 'ISSUE_IN_DISPUTE_CODES') {
            var valueToSelect = options.model.Type;
            $('<input id="ddStatusCode" name="' + options.field + '"/>')
                            .appendTo(container)
                                .kendoDropDownList({
                                        autoBind: true,
                                        dataTextField: "CaseTypeCode",
                                        dataValueField: "CaseTypeId",
                                        dataSource: $scope.CaseTypeCodeList,
                                        dataBound: function (e) {
                                            setTimeout(function () {
                                                $('#ddStatusCode').data('kendoDropDownList').select(function (dataItem) {
                                                    return dataItem.CaseTypeId === valueToSelect;
                                                });
                                                if ($('#ddStatusCode').data('kendoDropDownList').select() === -1) { //check whether any item is selected
                                                    $('#ddStatusCode').data('kendoDropDownList').select(0);
                                                }
                                            });
                                        }
            });
        }
        //LSS-10377 : added code for insert and update fix for ACCIDENT_TYPE_CODES
        else if ($scope.SelectedTable === 'ACCIDENT_TYPE_CODES') {
            var valueToSelect = options.model.Type;
            $('<input id="ddStatusCode" name="' + options.field + '"/>')
                .appendTo(container)
                .kendoDropDownList({
                    autoBind: true,
                    dataTextField: "CaseTypeCode",
                    dataValueField: "CaseTypeId",
                    dataSource: $scope.CaseTypeCodeList,
                    dataBound: function (e) {
                        setTimeout(function () {
                            $('#ddStatusCode').data('kendoDropDownList').select(function (dataItem) {
                                return dataItem.CaseTypeId === valueToSelect;
                            });
                            if ($('#ddStatusCode').data('kendoDropDownList').select() === -1) {
                                //check whether any item is selected
                                $('#ddStatusCode').data('kendoDropDownList').select(0);
                            }
                        });
                    }
                });
        }
        //LSS-10377 ends
        else {
            $('<input id="statuscode" class="k-textbox" type="Text"  required validationMessage="Type is required" class="k-textbox" required="required"  type="Text name="' + options.field + '"/>')
           .appendTo(container);
            $('<span class="k-invalid-msg" data-for="' + options.field + '"></span>').appendTo(container);
        }
    }

    //--------------- END - edit templates ----------------------

}]);