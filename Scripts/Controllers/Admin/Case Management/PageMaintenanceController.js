lssMvcApp.controllerProvider.register("PageMaintenanceCtrl", ['$scope', 'commonLssService', '$http', function ($scope, commonLssService, $http) {
    updateTokens();
    var preventAction = false;
    commonLssService.setTitle("Page Maintenance");
    var EnvId = localStorageService.get("userProfileData").EnvId;
    var EmployeeID = localStorageService.get("userProfileData").EmployeeId;
    var commonLabel = GetScreenLocalizationLabels("CommonScreen");// get common Screen label
    $scope.Labels = commonLssService.getCurrentLabels();
    $scope.PageMaintenanceGridOptions = jQuery.extend({}, commonLssService.lssGridConfig('LSS Eval Special Factor Codes Grid Export', 'PageMaintenanceGrid'));
    $scope.PageMaintenanceSource = new kendo.data.DataSource({
        transport: {
            parameterMap: function (options, operation) {
                if (operation !== "read" && options.models) {
                    return { models: kendo.stringify(options.models) };
                }
            },
            read: function (options) {
                $.ajax({
                    url: getpagedataAPI,
                    dataType: "json",
                    data: {
                        iEnvId: EnvId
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
                var varpageFamilyID = $("#PageFamilyName").data("kendoDropDownList").value();
                var VarPageFeatures = item.PageFeatures === undefined ? " " : item.PageFeatures;
                if (!CheckDuplicatePage("-1", item.PageKey, item.PageName, item.CompanyTypeCD)) {
                        $.ajax({
                            url: addpagedataAPI,
                            data: {
                                iEnvId: EnvId,
                                PageKey: item.PageKey,
                                PageName: item.PageName,
                                PageDesc: item.PageDesc,
                                CompanyCode: item.CompanyTypeCD,
                                PageFeatures: VarPageFeatures,
                                PageDialog: item.DialogInd,
                                FunctionFlag: item.FunctionFlag,
                                DependentPageInd: item.DependentPageInd,
                                EmployeeID: EmployeeID,
                                PageFamilyId: varpageFamilyID
                            },
                            async: false,
                            cache: false,
                            success: function (result) {
                                options.success(result);
                                $('#PageMaintenanceGrid').data('kendoGrid').dataSource.read();
                            },
                            error: function (result) {
                                console.log(result);
                                result;
                            }
                        });
                }
            },
            update: function (options) {
                preventAction = false;
                var item = options.data;
                var varpageFamilyID = $("#PageFamilyName").data("kendoDropDownList").value();
                var VarPageFeatures = item.PageFeatures === undefined ? " " : item.PageFeatures;
                console.log(item.PageId)
                if (!CheckDuplicatePage(item.PageId, item.PageKey, item.PageName, item.CompanyTypeCD)) {
                    $.ajax({
                        url: updatepagedataAPI,
                        data: {
                            iEnvId: EnvId,
                            PageId: item.PageId,
                            PageKey: item.PageKey,
                            PageName: item.PageName,
                            PageDesc: item.PageDesc,
                            CompanyCode: item.CompanyTypeCD,
                            PageFeatures: VarPageFeatures,
                            PageDialog: item.DialogInd,
                            FunctionFlag: item.FunctionFlag,
                            DependentPageInd: item.DependentPageInd,
                            EmployeeID: EmployeeID,
                            PageFamilyId: varpageFamilyID
                        },
                        async: false,
                        cache: false,
                        success: function (result) {
                            options.success(result);
                            var grid = $("#PageMaintenanceGrid").data("kendoGrid");
                            grid.dataSource.read();
                        },
                        error: function (result) {
                            console.log(result);
                            result;
                        }
                    });
                }
            }
        },
        schema: {
            model: {
                id: "PageId",
                fields: {
                    PageId: { type: "number" },
                    PageKey: {
                        type: "string", validation: {
                            required: {
                                message: "Page Key cannot be blank."
                            }
                        }
                    },
                    PageName: {
                        type: "string", validation: {
                            required: {
                                message: "Page Name cannot be blank."
                            }
                        }
                    },
                    PageDesc: { type: "string" },
                    CompanyTypeCD: { type: "string", nullable: false, defaultValue: "L" },
                    PageFeatures: { type: "string" },
                    DialogInd: { type: "string", nullable: false, defaultValue: "0" },
                    FunctionFlag: { type: "string", defaultValue: "N" },
                    DependentPageInd: { type: "string", defaultValue: "N" },
                    //PageFamilyName: { type: "string" },
                    //PageFamilyID: { type: "number" },
                    PageFamily: {},

                }

            }
        },
        pageSize: $scope.PageMaintenanceGridOptions.pageable.pageSize,

        requestStart: function (e) { //prevent grid navigation

            if (preventAction) {
                e.preventDefault();
            }
        }

    });

    $scope.PageMaintenanceGridOptions.dataSource = $scope.PageMaintenanceSource;
    $scope.PageMaintenanceGridOptions.edit = onGridEditing;
    $scope.PageMaintenanceGridOptions.toolbar = [{
        name: "create", text: "", imageClass: "fa fa-plus-circle fa-2x fade1"
}];

    $scope.PageMaintenanceGridOptions.dataBound = datalength;
    $scope.PageMaintenanceGridOptions.autobind = true;
    $scope.PageMaintenanceGridOptions.editable = {
        mode: "inline",
        confirmation: false
    };

    $scope.PageMaintenanceGridOptions.edit = function (e) {
        preventAction = true;
        e.container.find("button[name='btndetails'], button[name='btnpermission']").attr('style', 'display:none');
        e.container.find("input[name='PageKey']").attr('maxlength', '5');
        e.container.find("input[name='PageName']").attr('maxlength', '255');
        e.container.find("input[name='PageDesc']").attr('maxlength', '100');
    };

    $scope.PageMaintenanceGridOptions.saveChanges = function () {
        preventAction = false;
    };
    $scope.PageMaintenanceGridOptions.cancel = function () {
        preventAction = false;
    };

    $scope.PageMaintenanceGridOptions.saveChanges = function () {
        preventAction = false;
    };
    $scope.PageMaintenanceGridOptions.cancel = function () {
        preventAction = false;
    };
    $scope.PageMaintenanceGridOptions.columns = [
                { field: "PageId", title: "PageId", hidden: true, menu: false },
                { template: $("#Permission").html(), title: " ", menu: false },
                { template: $("#Details").html(), title: $scope.Labels.SRH1_PageControls, menu: false },
                { field: "PageKey", title: $scope.Labels.SRH1_Key },
                { field: "PageName", title: $scope.Labels.SRH1_Name },
                { field: "PageDesc", title: $scope.Labels.SRH1_Description },
                { field: "CompanyTypeCD", title: $scope.Labels.SRH1_CompanyCd, editor: CompanyTypeDropDownEditor },
                { field: "DialogInd", title: $scope.Labels.SRH1_Dialog, editor: DialogDropDownEditor, attributes: { "class": "textalignright" } },
                {
                    field: "DependentPageInd", title: $scope.Labels.SRH1_DependentPageInd, headerAttributes: { style: "white-space: normal" },
                    editor: "<label><input name='DependentPageInd' type='radio' data-bind='checked:DependentPageInd' value='Y'>&nbsp;Yes&nbsp;</label>"
                             + "<label><input name='DependentPageInd' type='radio' data-bind='checked:DependentPageInd' value='N'>&nbsp;No&nbsp;</label>"
                },
                {
                    field: "FunctionFlag", title: $scope.Labels.SRH1_FunctionFlag, headerAttributes: { style: "white-space: normal" },
                    editor: "<label><input name='FunctionFlag' type='radio' data-bind='checked:FunctionFlag' value='Y'>&nbsp;Yes&nbsp;</label>"
                             + "<label><input name='FunctionFlag' type='radio' data-bind='checked:FunctionFlag' value='N'>&nbsp;No&nbsp;</label>"
                },
                {
                    field: "PageFeatures", title: $scope.Labels.SRH1_Features,
                },
                { field: "PageFamily.PageFamilyName", title: $scope.Labels.SRH1_PageFamilyName, template: "#=PageFamily.PageFamilyName#", editor: PageFamilyNameDropDownEditor },
                {
                    field: "PageFamily.PageFamilyId", title: "PageFamilyId", template: "#=PageFamily.PageFamilyId#", hidden: true, menu: false
                },
                {
                 command: [{name: "edit", text: { edit: " ", cancel: " ", update: " " } }, { text: " ", imageClass: "k-icon k-delete", click: deleteItem }], title: "" },
    ];


    function DialogDropDownEditor(container, options) {
        var valDialogInd = options.model.DialogInd;
        $('<input id="dpDialogInd" name="' + options.field + '"/>')
                .appendTo(container)
                .kendoDropDownList({
                    dataTextField: "Text",
                    dataValueField: "id",
                    autoBind: true,
                    serverFiltering: true,
                    dataSource: [{ id: "0", Text: "Self" }, { id: "1", Text: "Dialog" }, { id: "2", Text: "New Window" }],
                    dataBound: function (e) {
                        setTimeout(function () {
                            $('#dpDialogInd').data('kendoDropDownList').select(function (dataItem) {
                                return dataItem.id === valDialogInd;
                            });
                        });
                    }
                })

    }
    function CompanyTypeDropDownEditor(container, options) {
        var valCompanyType = options.model.CompanyTypeCD;
        $('<input id="CompanyTypeCD" name="' + options.field + '"/>')
                .appendTo(container)
                .kendoDropDownList({
                    dataTextField: "Text",
                    dataValueField: "id",
                    autoBind: true,
                    serverFiltering: true,
                    dataSource: [{ id: "L", Text: "Law Firm" }, { id: "D", Text: "Division" }, { id: "B", Text: "Both" }],
                    dataBound: function (e) {
                        setTimeout(function () {
                            $('#CompanyTypeCD').data('kendoDropDownList').select(function (dataItem) {
                                return dataItem.id === valCompanyType;
                            });
                        });
                    }
                })
    }

    function PageFamilyNameDropDownEditor(container, options) {
        var valPageFamilyID = parseInt(options.model.PageFamily.PageFamilyID);
        $('<input id="PageFamilyName" name="' + options.field + '"/>')
                .appendTo(container)
                .kendoDropDownList({
                    dataTextField: "PageFamilyName",
                    dataValueField: "PageFamilyID",
                    autoBind: true,
                    serverFiltering: true,
                    dataSource: new kendo.data.DataSource({
                        transport: {
                            read: {
                                url: getallpagesfamilydataAPI,
                                dataType: "json",
                                data: {
                                    iEnvId: EnvId
                                }
                            },
                            schema: {
                                model: {
                                    id: "PageFamilyID",
                                    value: "PageFamilyName"
                                }
                            }
                        },
                        requestEnd: function (e) {
                            e.response.unshift({
                                PageFamilyName: "Select", PageFamilyID: 0
                            });

                        }
                    }),
                    dataBound: function (e) {
                        setTimeout(function () {
                            $('#PageFamilyName').data('kendoDropDownList').select(function (dataItem) {
                                return dataItem.PageFamilyID === valPageFamilyID;
                            });
                            if ($('#PageFamilyName').data('kendoDropDownList').select() === -1) { //check whether any item is selected
                                $('#PageFamilyName').data('kendoDropDownList').select(0);
                            }
                        });
                    }
                })
    }

    function CheckDuplicatePage(_PageID, _PageKey, _PageName, _cmpnyTypeCD) {
        var Result = false;
        $.ajax({
            url: isduplicatepagedataAPI,
            dataType: "json",
            data: {
                iEnvId: EnvId,
                PageID: _PageID,
                PageKey: _PageKey,
                PageName: _PageName,
                cmpnyTypeCD: _cmpnyTypeCD
            },
            async: false,
            cache: false,
            success: function (result) {
                if (result === true) {
                    bootbox.alert({ message: $scope.Labels.RecordExists, title: commonLabel.MsgTitle });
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
        var PageId = dataItem.PageId;
        var PageName = dataItem.PageName

        bootbox.dialog({
            message: ("Are yoy sure you want to delete page (#PageName#)?").replace("#PageName#", PageName),
            title: "Alert",
            buttons: {
                Yes: {
                    label: "Yes",
                    callback: function () {

                        $.ajax({
                            url: deletepagedataAPI,
                            data: {
                                iEnvId: EnvId,
                                PageID: dataItem.PageId
                            },
                            async: false,
                            cache: false,
                            success: function (result) {
                                if (result.BusinessErrors !== undefined) {
                                    bootbox.dialog({
                                        message: result.BusinessErrors[0].DESCRIPTION,
                                        title: "Alert",
                                        buttons: {
                                            OK: {
                                                label: "OK"
                                            }
                                        }
                                    });
                                }
                                var grid = $("#PageMaintenanceGrid").data("kendoGrid")
                                grid.dataSource.read();
                            },
                            error: function (result) {
                                console.log(result);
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
    function datalength(kendoEvent) {
        preventAction = false;
        length = kendoEvent.sender.dataSource._data.length;
        commonLssService.CheckGrid($scope.Labels.GridExport, 'PageMaintenanceGrid');
    }
    function onGridEditing(arg) {
        preventAction = true;
        arg.container.find("input[name='permission']").attr('disable', 'true');
    }
    $scope.details = function (dataItem) {
        var ObjPage = { PageId: dataItem.PageId, PageName: dataItem.PageName}
        commonLssService.PanelId = 'PageMaintenanceDetails';
        commonLssService.SysName = "Page Details";
        commonLssService.setLetterFormatState({Obj: ObjPage });
    }


    $scope.permission = function (dataItem) {
        var ObjPage = { PageId: dataItem.PageId, PageName: dataItem.PageName}
        commonLssService.PanelId = 'PageMaintenancePermissions';
        commonLssService.SysName = "Page Permissions";
        commonLssService.setLetterFormatState({Obj: ObjPage });
    }

}]);