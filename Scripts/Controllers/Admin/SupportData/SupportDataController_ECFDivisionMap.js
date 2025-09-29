lssMvcApp.controllerProvider.register("SupportData_ECFDivMapCtrl", ['$scope', '$http', '$compile', 'commonLssService', 'lssAPIFactory', function ($scope, $http, $compile, commonLssService, lssAPIFactory) {
    updateTokens();

    commonLssService.setTitle("Support Data");

    var preventAction = false;


    $scope.gridECFDivMap_Options = jQuery.extend({}, commonLssService.lssGridConfig('LSS ' + $scope.SelectedTable + ' Grid Export', ('grid' + $scope.SelectedTable)));

    $scope.gridECFDivMap_DataSource = new kendo.data.DataSource({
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
                        url: getEcfDivisionMapDataAPI,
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
                id: "ECF_DIVISION_MAP_ID",
                fields: {
                    LSS_DIVISION_ID: { hidden: false },
                    COMPLIANCE_DESC: { hidden: false },
                    ECF_CLAIM_OFFICE: { hidden: false },
                    SEND_TO_USERID: { hidden: false }
                }
            }
        },
        pageSize: $scope.gridECFDivMap_Options.pageable.pageSize,
        requestStart: function (e) { //prevent grid navigation
            if (preventAction) {
                e.preventDefault();
            }
        }
    });

    $scope.gridECFDivMap_Options.dataSource = $scope.gridECFDivMap_DataSource;
    $scope.gridECFDivMap_Options.editable = { mode: "inline", confirmation: false };
    $scope.gridECFDivMap_Options.autoBind = false;
    $scope.gridECFDivMap_Options.toolbar = [{ name: "create", text: "", imageClass: "fa fa-plus-circle fa-2x fade1" }];
    $scope.gridECFDivMap_Options.edit = function (e) {
        preventAction = true;
    }
    $scope.gridECFDivMap_Options.cancel = function (e) { preventAction = false; }
    $scope.gridECFDivMap_Options.dataBound = function (e) { preventAction = false; commonLssService.CheckGrid('LSS ' + $scope.SelectedTable + ' Grid Export', ('grid' + $scope.SelectedTable)); }

    $scope.gridECFDivMap_Options.columns = [
       { field: "ECF_DIVISION_MAP_ID", title: $scope.Labels.Code, editor: CodeEditor },
       { field: "LSS_DIVISION_ID", title: $scope.Labels.Division, editor: DivisionEditor },
       { field: "ECF_CLAIM_OFFICE", title: $scope.Labels.ClaimsOffice },
       { field: "SEND_TO_USERID", title: $scope.Labels.SendToUser },
       {
           command: [{ name: "edit", text: { edit: " ", cancel: " ", update: " " } }, { text: " ", imageClass: "k-icon k-delete", click: gridDataDeleteEvent }], title: " ", width: "100px", menu: false
       }
    ];

    function gridDataCreateOrUpdateEvent(flag, options) {
        var isValid = ValidateData();
        if (isValid) {
            var _data = PrepareData(flag, options.data);
            $scope.AlterSupportTableData(flag, _data);

            var gridName = '#grid' + $scope.SelectedTable;
            var grid = $(gridName).data("kendoGrid");
            grid.dataSource.read();
        }
    }

    function gridDataDeleteEvent(e) {
        var dataItem = this.dataItem($(e.currentTarget).closest("tr"));
        var deleteData = PrepareData("D", dataItem);
        var deleteMessage = $scope.SelectedTable + ": " + dataItem.ECF_DIVISION_MAP_ID;
        $scope.gridDataDelete(e, deleteData, deleteMessage);
    }

    function ValidateData() {
        var isValid = false;
        var divisionId = "";

        if ($("#ddDivisionList").data("kendoDropDownList") !== null)
            divisionId = $("#ddDivisionList").data("kendoDropDownList").value();

        if (divisionId === "") {
            bootbox.dialog({
                message: $scope.Labels.DivisionSelectionMessage,
                title: $scope.Labels.alertTitle,
                buttons: {
                    Ok: {
                        label: "Ok"
                    }
                }
            });
            return isValid;
        }

        return true;
    }

    function PrepareData(alterFlag, dataItem) {
        var sData = "";
        var divisionId = "";
        if (alterFlag !== "D") {
            if ($("#ddDivisionList").data("kendoDropDownList") !== null)
                divisionId = $("#ddDivisionList").data("kendoDropDownList").value();
        }
        if (alterFlag === "I") {
            sData = dataItem.ECF_DIVISION_MAP_ID + "##" + divisionId + "##" + dataItem.ECF_CLAIM_OFFICE + "##" + dataItem.SEND_TO_USERID;
        }
        else if (alterFlag === "U") {
            sData = dataItem.ECF_DIVISION_MAP_ID + "##" + divisionId + "##" + dataItem.ECF_CLAIM_OFFICE + "##" + dataItem.SEND_TO_USERID;
        }
        else if (alterFlag === "D") {
            sData = dataItem.ECF_DIVISION_MAP_ID + "##" + divisionId + "##" + dataItem.ECF_CLAIM_OFFICE + "##" + dataItem.SEND_TO_USERID;
        }

        return sData;
    }

    //--------------- START - edit templates ----------------------

    $scope.DivisionList = {
        transport: {
            read: function (options) {
                $.ajax({
                    url: getAllDivisionNamesAPI,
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

    function DivisionEditor(container, options) {
        var valueToSelect = options.model.LSS_DIVISION_ID;
        $('<input id="ddDivisionList" name="' + options.field + '"/>')
                    .appendTo(container)
                        .kendoDropDownList({
                            autoBind: true,
                            dataTextField: "CompanyName",
                            dataValueField: "CompanyId",
                            dataSource: $scope.DivisionList,
                            dataBound: function (e) {
                                setTimeout(function () {
                                    $('#ddDivisionList').data('kendoDropDownList').select(function (dataItem) {
                                        return dataItem.CompanyId === valueToSelect;
                                    });
                                    if ($('#ddDivisionList').data('kendoDropDownList').select() === -1) { //check whether any item is selected
                                        $('#ddDivisionList').data('kendoDropDownList').select(0);
                                    }
                                });
                            }
                        });
    }

    function CodeEditor(container, options) {
        $('<input id="code" class="k-textbox" disabled type="Text" name="' + options.field + '"/>')
        .appendTo(container);
    }

    //--------------- END - edit templates ----------------------
}]);