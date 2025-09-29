lssMvcApp.controllerProvider.register("PageMaintenanceDetailCtrl", ['$scope', 'commonLssService', '$http', function ($scope, commonLssService, $http) {
    updateTokens();
    var EnvId = localStorageService.get("userProfileData").EnvId;
    var EmployeeID = localStorageService.get("userProfileData").EmployeeId;
    var commonLebel = commonLssService.getCurrentLabels();// get common Screen label
    $scope.Labels = commonLssService.getCurrentLabels();
    var PageId = commonLssService.getLetterFormatState().Obj.PageId;
    $scope.objPageName = commonLssService.getLetterFormatState().Obj.PageName;
    var preventAction = false;

    $scope.PageMaintenanceDetailGridOptions = jQuery.extend({}, commonLssService.lssGridConfig('LSS Page Details Grid Export', 'PageMaintenanceDetailGrid'));
    $scope.PageMaintenanceDetailSource = new kendo.data.DataSource({
        transport: {
            parameterMap: function (options, operation) {
                if (operation !== "read" && options.models) {
                    return { models: kendo.stringify(options.models) };
                }
            },
            read: function (options) {
                $.ajax({
                    url: getcontroldataAPI,
                    dataType: "json",
                    data: {
                        iEnvId: EnvId,
                        PageId: PageId
                    },
                    async: false,
                    cache: false,
                    success: function (result) {

                        options.success(result);

                    },
                    error: function (result) {
                        console.log(result);
                    }
                });
            },

            create: function (options) {
               preventAction = false;       
                var item = options.data;
                var VarName = item.Name === undefined ? " " : item.Name;
                var VarControlId = item.ControlId === undefined ? "" : item.ControlId;
                var varControlType = $("#dpControlType").data("kendoDropDownList").text() === undefined ? "" : $("#dpControlType").data("kendoDropDownList").text();
               
                if (!CheckDuplicateControl("-1", PageId, VarName, VarControlId, varControlType)) {

                    $.ajax({
                        url: addpagecontroldataAPI,
                        data: {
                            iEnvId: EnvId,
                            intCurrentPageID: PageId,
                            strControlName: VarName,
                            strControlId: VarControlId,
                            strControlType: varControlType,
                            EmployeeID: EmployeeID
                        },
                        async: false,
                        cache: false,
                        success: function (result) {
                            //options.success(result);
                            $('#PageMaintenanceDetailGrid').data('kendoGrid').dataSource.read();                        
                        },
                        error: function (result) {
                            console.log(result);
                            result;
                        }
                    });             
                }            
            },
            update: function (options) {          
                var item = options.data;


               var VarName = item.Name === undefined ? " " : item.Name;
                var VarControlId = item.ControlId === undefined ? "" : item.ControlId;
                var varControlType = $("#dpControlType").data("kendoDropDownList").text();
                
                if (!CheckDuplicateControl(item.PageControlId, PageId, VarName, VarControlId, varControlType)) {
                    $.ajax({
                        url: updatecontroldataAPI,
                        data: {
                            iEnvId: EnvId,
                            PageControlID: item.PageControlId,
                            strControlName: VarName,
                            strControlId: VarControlId,
                            strControlType: varControlType

                        },
                        async: false,
                        cache: false,
                        success: function (result) {
                            options.success(result);
                            $('#PageMaintenanceDetailGrid').data('kendoGrid').dataSource.read();
                        },
                        error: function (result) {
                            result;
                        }
                    });
                }
            }
        },
        schema: {
            model: {
                id: "PageControlId",
                fields: {
                    PageId: { type: "number" },
                    Name: {
                        type: "string", validation: {
                            required: {
                                message: $scope.Labels.ControlNameBlank
                            }
                        }
                    },
                    ControlId: {
                        type: "string", validation: {
                            required: {
                                message: $scope.Labels.ControlIDBlank
                            }
                        }
                    }
                }

            }
        },
        pageSize: $scope.PageMaintenanceDetailGridOptions.pageable.pageSize,
        requestStart: function (e) { //prevent grid navigation

            if (preventAction) {
                e.preventDefault();
            }
        }

    });

    $scope.PageMaintenanceDetailGridOptions.dataSource = $scope.PageMaintenanceDetailSource;

    $scope.PageMaintenanceDetailGridOptions.toolbar = [{
        name: "create", text: "", imageClass: "fa fa-plus-circle fa-2x fade1"
    }];
    $scope.PageMaintenanceDetailGridOptions.dataBound = datalength;
    $scope.PageMaintenanceDetailGridOptions.autobind = true;
    $scope.PageMaintenanceDetailGridOptions.editable = {
        mode: "inline",
        confirmation: false
    };
    $scope.PageMaintenanceDetailGridOptions.edit = function (e) {
        preventAction = true;
     
    };
    $scope.PageMaintenanceDetailGridOptions.columns = [
                { field: "PageControlId", title: "PageControlId", hidden: true, menu: false },
                { field: "PageId", title: "PageId", hidden: true, menu: false },
                { field: "Name", title: $scope.Labels.ADPMD_Name},
                { field: "ControlId", title: $scope.Labels.ADPMD_ID },
                { field: "ControlType", title: $scope.Labels.ADPMD_ControlType, editor: DialogDropDownEditor },
                { command: [{ name: "edit", text: { edit: " ", cancel: " ", update: " " } }, { text: " ", imageClass: "k-icon k-delete", click: deleteItem }], title: "" }
               ];

    function DialogDropDownEditor(container, options) {   
        var valCompanyType = options.model.CompanyTypeCD;
        $scope.ControlTypeVal = options.model.ControlType;

        $('<input id="dpControlType" name="' + options.field + '"/>')
                .appendTo(container)
                .kendoDropDownList({
                    dataTextField: "Text",
                    dataValueField: "Text",
                    autoBind: true,
                    serverFiltering: true,
                    dataSource: [{ id: "0", Text: " " }, { id: "1", Text: "LABEL" }, { id: "2", Text: "DROPDOWN" }, { id: "3", Text: "TXT" }, { id: "4", Text: "BTN" }, { id: "5", Text: "RDO" }, { id: "6", Text: "DVTTL" }, { id: "7", Text: "CHK" }, { id: "8", Text: "ANCHOR" }, { id: "9", Text: "IMAGE" }],
                    dataBound: function (e) {
                        setTimeout(function () {
                            $('#dpControlType').data('kendoDropDownList').select(function (dataItem) {
                                return dataItem.Text === $scope.ControlTypeVal;
                            });
                            if ($('#dpControlType').data('kendoDropDownList').select() === -1) { //check whether any item is selected
                                $('#dpControlType').data('kendoDropDownList').select(0);
                            }
                        });
                    }
                });
    }

    function CheckDuplicateControl(_PageControlId, _PageId, _Name, _ControlId, _ControlType) {
        var Result = false;
        $.ajax({
            url: isduplicatecontroldataAPI,
            dataType: "json",
            data: {
                iEnvId: EnvId,
                PageControlId: _PageControlId,
                PageID: _PageId,
                ControlName: _Name,
                ControlId: _ControlId,
                ControlType: _ControlType
            },
            async: false,
            cache: false,
            success: function (result) {
                if (result === true) {
                    bootbox.alert({ message: $scope.Labels.RecordExists, title: commonLebel.MsgTitle });
                }
                Result = result

            },
            error: function (result) {
                
            }
        });
        return Result;
    }

    function deleteItem(e) {
        if (e)
            e.preventDefault();
        var dataItem = this.dataItem($(e.currentTarget).closest("tr"));
        var PageControlId = dataItem.PageControlId;
        var PageControlName = dataItem.Name;
        bootbox.dialog({
            message: ($scope.Labels.DeleteConfirm).replace("#PageControlName#", PageControlName),
            title: $scope.Labels.Alert,
            buttons: {
                Yes: {
                    label: $scope.Labels.Yes,
                    callback: function () {

                        $.ajax({
                            url: deletecontroldataAPI,
                            data: {
                                iEnvId: EnvId,
                                PageControlId: dataItem.PageControlId
                            },
                            async: false,
                            cache: false,
                            success: function (result) {
                                var grid = $("#PageMaintenanceDetailGrid").data("kendoGrid")
                                grid.dataSource.read();
                            },
                            error: function (result) {
                                result;
                            }
                        });
                    }
                },
                No: {
                    label: $scope.Labels.No,
                    callback: function () {

                    }
                }
            }
        });

    }
    function datalength(kendoEvent) {
        length = kendoEvent.sender.dataSource._data.length;
        commonLssService.CheckGrid('LSS Page Details Grid Export', 'PageMaintenanceDetailGrid');
    }

    $scope.PageFunctions = function () {
        commonLssService.PanelId = 'PageMaintenance';
        commonLssService.SysName = "Page Maintenance";
    }

}]);