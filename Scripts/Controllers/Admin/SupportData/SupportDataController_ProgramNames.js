lssMvcApp.controllerProvider.register("SupportData_ProgramNamesCtrl", ['$scope', '$http', '$compile', 'commonLssService', 'lssAPIFactory', function ($scope, $http, $compile, commonLssService, lssAPIFactory) {
    updateTokens();

    commonLssService.setTitle("Support Data");

    var preventAction = false; 

     
    $scope.gridProgramNames_Options = jQuery.extend({}, commonLssService.lssGridConfig('LSS ' + $scope.SelectedTable + ' Grid Export', ('grid' + $scope.SelectedTable)));

    $scope.gridProgramNames_DataSource = new kendo.data.DataSource({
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
                        url: getProgramNamesAPI,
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
                    Name: {
                        validation: {
                            required: {
                                message: $scope.Labels.InputValidationMessage
                            }
                        }
                    },
                  
                    Status: {
                        defaultValue: {
                            text: "Active", value: "A"
                        }
                    }
                }
            }
        },
        pageSize: $scope.gridProgramNames_Options.pageable.pageSize,
        requestStart: function (e) { //prevent grid navigation
            if (preventAction) {
                e.preventDefault();
            }
        }
    });

    $scope.gridProgramNames_Options.dataSource = $scope.gridProgramNames_DataSource;
    $scope.gridProgramNames_Options.editable = { mode: "inline", confirmation: false };
    $scope.gridProgramNames_Options.autoBind = false;
    $scope.gridProgramNames_Options.toolbar = [{ name: "create", text: "", imageClass: "fa fa-plus-circle fa-2x fade1" }];
    $scope.gridProgramNames_Options.edit = function (e) {
        preventAction = true;
        if (e.model.isNew() == true) {
            $("#code").prop("disabled", false);
        }
        
    }
    $scope.gridProgramNames_Options.cancel = function (e) { preventAction = false; }
    $scope.gridProgramNames_Options.dataBound = function (e) { preventAction = false; commonLssService.CheckGrid('LSS ' + $scope.SelectedTable + ' Grid Export', ('grid' + $scope.SelectedTable)); }
    $scope.gridProgramNames_Options.columns = [     
       { field: "Name", title: $scope.Labels.Name, editor: CodeEditor },
       { field: "Status", title: $scope.Labels.Status, editor: statusEditor },

       {
           command: [{ name: "edit", text: { edit: " ", cancel: " ", update: " " } }], title: " ", width: "100px", menu: false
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
        var deleteMessage = $scope.SelectedTable + ": " + dataItem.Code;
        $scope.gridDataDelete(e, deleteData, deleteMessage);
    }

    function PrepareData(alterFlag, dataItem) {
        var sData = "";
        var statusCode = '';
        if ($("#ddStatusList").data("kendoDropDownList") !== null)
            statusCode = $("#ddStatusList").data("kendoDropDownList").value();

        if (alterFlag === "I") {
            sData = "-1##" + dataItem.Name + '##' + statusCode;
        }
        else if (alterFlag === "U") {
            sData = dataItem.Id + "##" + dataItem.Name + '##' + statusCode;
        }
        else if (alterFlag === "D") {
            sData = dataItem.Id + "##" + dataItem.Name + '##' + statusCode;
        }

        return sData;
    }

    //--------------- START - edit templates ----------------------

    $scope.StatusList = [{ text: "Active", value: "A" },
                { text: "Inactive", value: "I" }]

  

    function statusEditor(container, options) {
        var valueToSelect = options.model.Status;
        $('<input id="ddStatusList" required name="' + options.field + '"/>')
                        .appendTo(container)
                            .kendoDropDownList({
                                autoBind: true,
                                dataTextField: "text",
                                dataValueField: "value",
                                dataSource: $scope.StatusList,
                                dataBound: function (e) {
                                    setTimeout(function () {
                                        $('#ddStatusList').data('kendoDropDownList').select(function (dataItem) {
                                            return dataItem.value === valueToSelect;
                                        });
                                    });
                                }
                            });
    }

    
    function CodeEditor(container, options) {
        $('<input id="name" class="k-textbox" required="required"  type="Text" name="' + options.field + '"/>')
        .appendTo(container);
    }

    //--------------- END - edit templates ----------------------

}]);