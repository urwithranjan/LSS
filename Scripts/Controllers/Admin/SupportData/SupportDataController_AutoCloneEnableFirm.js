//LSS-8304 
lssMvcApp.controllerProvider.register("SupportData_AutoCloneEnableFirmCtrl", ['$scope', '$http', '$compile', 'commonLssService', 'lssAPIFactory', function ($scope, $http, $compile, commonLssService, lssAPIFactory) {
    updateTokens();
    
    commonLssService.setTitle("Support Data");

    var preventAction = false;


    $scope.gridAutoCloneEnableFirm_Options = jQuery.extend({}, commonLssService.lssGridConfig('LSS ' + $scope.SelectedTable + ' Grid Export', ('grid' + $scope.SelectedTable)));

    $scope.gridAutoCloneEnableFirm_DataSource = new kendo.data.DataSource({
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
                        url: getAutoCloneEnableFirmAPI,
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
                    CODE: { hidden: true },
                    LSS_FIRM_ID: { hidden: false },
                    LSS_FIRM_NAME: { hidden: false},
                    STATUS: { hidden: false }
                }
            }
        },
        pageSize: $scope.gridAutoCloneEnableFirm_Options.pageable.pageSize,
        requestStart: function (e) { //prevent grid navigation
            
            if (preventAction) {
                e.preventDefault();
            }
        }
    });

    $scope.gridAutoCloneEnableFirm_Options.dataSource = $scope.gridAutoCloneEnableFirm_DataSource;
    $scope.gridAutoCloneEnableFirm_Options.editable = { mode: "inline", confirmation: false };
    $scope.gridAutoCloneEnableFirm_Options.autoBind = false;
    $scope.gridAutoCloneEnableFirm_Options.toolbar = [{ name: "create", text: "", imageClass: "fa fa-plus-circle fa-2x fade1" }];
    $scope.gridAutoCloneEnableFirm_Options.edit = function (e) {
        
        preventAction = true;
    }
    $scope.gridAutoCloneEnableFirm_Options.cancel = function (e) {  preventAction = false; }
    $scope.gridAutoCloneEnableFirm_Options.dataBound = function (e) {
         preventAction = false; commonLssService.CheckGrid('LSS ' + $scope.SelectedTable + ' Grid Export', ('grid' + $scope.SelectedTable));
    }

    $scope.gridAutoCloneEnableFirm_Options.columns = [
        {
            field: "CODE", title: '#', editor: CodeEditor, hidden: true
        },
        {
            field: "LSS_FIRM_ID", title: 'Firm Id', editor: FirmIdEditor
        },
        {
            field: "LSS_FIRM_NAME", title: 'Firm Name', editor: FirmEditor
        },
        {
            field: "STATUS", title: 'Auto Clone Indicator', editor: statusEditor
        },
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
        var deleteMessage = $scope.SelectedTable + ": " + dataItem.LSS_FIRM_NAME;
        $scope.gridDataDelete(e, deleteData, deleteMessage);
    }

    function ValidateData() {
        
        var isValid = false;
        var firmId = "";

         
        if ($("#ddFirmNamesList").data("kendoDropDownList") !== null)
            firmId = $("#ddFirmNamesList").data("kendoDropDownList").value();

        if (firmId === "") {
            bootbox.dialog({
                message:"Firm Selection is required",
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
        var firmId = "";
        var status = "";

        if ($("#ddFirmNamesList").data("kendoDropDownList") !== null)
            firmId = $("#ddFirmNamesList").data("kendoDropDownList").value();

        if (alterFlag === "I") {
            if ($('#ddStatusList').data('kendoDropDownList') !== null)
                status = $('#ddStatusList').data('kendoDropDownList').value();
            sData = Number(firmId) + "##" + status + "##";
        }
        else if (alterFlag === "U")
            sData = dataItem.CODE + "##" + dataItem.STATUS;
        else if (alterFlag === "D") {
            sData = dataItem.CODE + "##" + dataItem.LSS_FIRM_ID + "##" + dataItem.LSS_FIRM_NAME + "##" + dataItem.STATUS;
        }
        return sData;
    }

    //--------------- START - edit templates ----------------------

    $scope.FirmNamesList = {
        transport: {
            read: function (options) {
                
                $.ajax({
                    url: lawfirmAPI,
                    data: {
                        envID: localStorageService.get("userProfileData").EnvId,
                        companyID: localStorageService.get("userProfileData").CompanyId,
                        companyCode: localStorageService.get("userProfileData").CompanyTypeCode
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
    };

    
    function FirmEditor(container, options) {
        var valueToSelect = options.model.LSS_FIRM_NAME;
        var dropdowndisable = (Number(options.model.CODE) > 0) ? 'disabled' : '';
        
        $('<input id="ddFirmNamesList" ' + dropdowndisable + ' name="' + options.field + '"/>')
                .appendTo(container)
                    .kendoDropDownList({
                        autoBind: true,
                        dataTextField: "LawFirm",
                        dataValueField: "LawFirmID",
                        dataSource: $scope.FirmNamesList,
                        dataBound: function (e) {
                            
                            setTimeout(function () {
                                $('#ddFirmNamesList').data('kendoDropDownList').select(function (dataItem) {
                                    return dataItem.LawFirm === valueToSelect;
                                });
        
                                if ($('#ddFirmNamesList').data('kendoDropDownList').select() === -1) { //check whether any item is selected
                                    $('#ddFirmNamesList').data('kendoDropDownList').select(0);
                                }});
                            }
    });
}

    function CodeEditor(container, options) {
        
    $('<input id="code" class="k-textbox" disabled type="Text" name="' + options.field + '"/>')
    .appendTo(container);
}
    function FirmIdEditor(container, options) {
        
    $('<input id="FirmID" class="k-textbox" disabled type="Text" name="' + options.field + '"/>')
    .appendTo(container);
}

$scope.StatusList = [{ text: "Y", value: "Y" },
                { text: "N", value: "N" }]

function statusEditor(container, options) {
    
    var valueToSelect = options.model.STATUS;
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
                                    if($('#ddStatusList').data('kendoDropDownList').select()===-1)
                                    {
                                        $('#ddStatusList').data('kendoDropDownList').select(0);
                                    }

                                });
                            }
                        });
}

//--------------- END - edit templates ----------------------

}]);