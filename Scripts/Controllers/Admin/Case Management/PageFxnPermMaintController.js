lssMvcApp.controllerProvider.register("PageFxnPermMaintCtrl", ['$scope', 'commonLssService', '$http', '$state', function ($scope, commonLssService, $http, $state) {
    updateTokens();
    commonLssService.setTitle("Functions and Permissions Maintenance");
    var Env = localStorageService.get("userProfileData").EnvId;
    var EmployeeId = localStorageService.get("userProfileData").EmployeeId;
    var preventAction = false;

    $scope.Labels = commonLssService.getCurrentLabels();

    $scope.PageFunctionGridOptions = jQuery.extend({}, commonLssService.lssGridConfig('LSS Page Function Data Grid Export', 'PageFunctionGrid'));
    $scope.PageFunctionGridOptions.pageable.pageSize = 5;
    $scope.PageFunctionGridDataSource = new kendo.data.DataSource({
        transport: {
            parameterMap: function (options, operation) {
                if (operation !== "read" && options.models) {
                    return { models: kendo.stringify(options.models) };
                }
            },
            read: function (options) {
                $.ajax({
                    url: getPageFunctionsDataAPI,
                    dataType: "json",
                    data: {
                        Envid: Env
                    },
                    async: false,
                    cache: false,
                    success: function (result) {
                        options.success(result);
                    },
                    error: function (result) {
                    }
                });
            },
            create: function (options) {
                preventAction = false;
                var pageID = $("#PageName").data("kendoDropDownList").text().trim().split('-')[0].toString();
                var functionDesc = options.data.FunctionDesc;
                if (typeof (functionDesc) == "undefined") {
                    functionDesc = "";
                }
                $.ajax({

                    url: pageFunctionsInsertUpdateDeleteAPI,
                    dataType: "json",
                    data: {
                        iEnvId: Env,
                        FunctionId: -1,
                        PageId: pageID,
                        FunctionKey: options.data.FunctionKey,
                        FunctionDesc: functionDesc,
                        EmployeeId: EmployeeId,
                        command: "I"
                    },
                    async: false,
                    cache: false,
                    success: function (result) {
                        if (result === 2) {
                            bootbox.alert({
                                message: $scope.Labels.ErrorDupMsg, title: "Error"
                            });
                        }
                        var grid = $("#PageFunctionGrid").data("kendoGrid");
                        grid.dataSource.read();
                    },
                    error: function (result) {
                        alert(result);
                    }
                });
            },
            update: function (options) {
                preventAction = false;
                var pageID = $("#PageName").data("kendoDropDownList").text().trim().split('-')[0].toString();
                var functionDesc = options.data.FunctionDesc;
                if (typeof (functionDesc) == "undefined") {
                    functionDesc = "";
                }
                $.ajax({

                    url: pageFunctionsInsertUpdateDeleteAPI,
                    dataType: "json",
                    data: {
                        iEnvId: Env,
                        FunctionId: options.data.FunctionID,
                        PageId: pageID,
                        FunctionKey: options.data.FunctionKey,
                        FunctionDesc: functionDesc,
                        EmployeeId: EmployeeId,
                        command: "U"
                    },
                    async: false,
                    cache: false,
                    success: function (result) {
                        if (result === 2) {
                            bootbox.alert({
                                message: $scope.Labels.ErrorDupMsg, title: "Error"
                            });
                        }
                        var grid = $("#PageFunctionGrid").data("kendoGrid");
                        grid.dataSource.read();
                    },
                    error: function (result) {
                        alert(result);
                    }
                });
            }
        },

        schema: {
            model: {
                id: "FunctionID",
                fields: {
                    Page: {},
                    FunctionKey: { validation: { maxlength: ValidateField, required: true, required: { message: $scope.Labels.ErrorFnKeyMsg } }, },
                    FunctionDesc: { validation: { maxlength: ValidateField, required: true, required: { message: $scope.Labels.ErrorFnDescMsg } }, }
                }
            }
        },

        pageSize: $scope.PageFunctionGridOptions.pageable.pageSize,
        requestStart: function (e) { //prevent grid navigation

            if (preventAction) {
                e.preventDefault();
            }
        }
    });
    $scope.PageFunctionGridOptions.dataSource = $scope.PageFunctionGridDataSource;
    $scope.PageFunctionGridOptions.toolbar = [{ name: "create", text: "", imageClass: "fa fa-plus-circle fa-2x fade1" }];
    $scope.PageFunctionGridOptions.dataBound = datalen;
    $scope.PageFunctionGridOptions.autobind = true;
    $scope.PageFunctionGridOptions.editable = {
        mode: "inline",
        confirmation: false
    };
    $scope.PageFunctionGridOptions.edit = function (e) {
        preventAction = true;
        $scope.pageIDVal = e.model.Page.PageName;
    }
    $scope.PageFunctionGridOptions.cancel = function (e) {
        preventAction = false;
    }
    $scope.PageFunctionGridOptions.columns = [
    { field: "FunctionID", title: "Function ID", hidden: true, menu: false },
    {
        field: "Page.PageName", title: $scope.Labels.LblPage, template: "#=Page.PageName#", editor: pageNameEditor
    },
    {
        field: "FunctionKey", title: $scope.Labels.LblFunctionKey
    },
    {
        field: "FunctionDesc", title: $scope.Labels.LblFunctionDesc
    },
    {
        command: [{ name: "edit", text: { edit: " ", cancel: " ", update: " " } }, { text: " ", imageClass: "k-icon k-delete", click: delItem }], title: "", width: "100px"
    }
    ];

    function datalen(kendoEvent) {

        preventAction = false;
        commonLssService.CheckGrid('LSS Page Function Data Grid Export', 'PageFunctionGrid');
    }

    function ValidateField(input) {
        if (input.is("[data-bind='value:FunctionKey']") && input.val().length > 30) {
            input.attr("data-maxlength-msg", $scope.Labels.ErrorMaxLengthMsg);
            return false;
        }
        if (input.is("[data-bind='value:FunctionDesc']") && input.val().length > 255) {
            input.attr("data-maxlength-msg", $scope.Labels.ErrorMaxLengthFnDescMsg);
            return false;
        }
        return true;
    }

    function pageNameEditor(container, options) {
        $('<input id="PageName" required validationMessage="Please select a Page name." name="' + options.field + '"/>')
            .appendTo(container)
                .kendoDropDownList({
                    autoBind: true,
                    dataTextField: "PageName",
                    dataValueField: "PageID",
                    serverFiltering: true,
                    dataSource: {
                        transport: {
                            read: {
                                url: getPageNamesAPI,
                                data: {
                                    Envid: Env
                                }
                            }
                        },
                    },
                    dataBound: function (e) {
                        setTimeout(function () {
                            $('#PageName').data('kendoDropDownList').select(function (dataItem) {
                                return dataItem.PageName.trim().split('-')[0].toString() === $scope.pageIDVal.trim().split('-')[0].toString();
                            });
                        });
                        $('<span class="k-invalid-msg" data-for="' + options.field + '"></span>').appendTo(container);
                    }
                });
    }

    function delItem(e) {
        if (e)
            e.preventDefault();
        var dataItem = this.dataItem($(e.currentTarget).closest("tr"));
        bootbox.dialog({
            message: $scope.Labels.ErrorDelMsg.replace("[FNDESC]", dataItem.FunctionDesc),
            title: "Question",
            buttons: {
                Yes: {
                    label: "Yes",
                    callback: function () {

                        $.ajax({
                            url: pageFunctionsInsertUpdateDeleteAPI,
                            dataType: "json",
                            data: {
                                iEnvId: Env,
                                FunctionId: dataItem.FunctionID,
                                PageId: "0",
                                FunctionKey: "",
                                FunctionDesc: "",
                                EmployeeId: EmployeeId,
                                command: "D"
                            },
                            async: false,
                            cache: false,
                            success: function (result) {
                                var grid = $("#PageFunctionGrid").data("kendoGrid");
                                grid.dataSource.read();
                            },
                            error: function (result) {

                            }
                        });
                    }
                },
                NO: {
                    label: "No"
                }
            }

        });
    }

   



    //////////////////////////////////////////////////////////////////
    /////////////////////////////////////////////////////////////////
    /////////////////////////////////////////////////////////////////

    $("#pageDropDown").kendoDropDownList({
        dataSource: {
            transport: {
                read: {
                    url: getPageNamesAPI,
                    data: {
                        Envid: Env
                    }
                }
            },
        },
        dataTextField: "PageName",
        dataValueField: "PageID",
        optionLabel: "ALL",
        change: function () {
            loadFxnDesc1()
        },
    });



    $("#functionsDropDown").kendoDropDownList({
        dataTextField: "FunctionDesc",
        dataValueField: "FunctionKey",
        dataSource: {
            transport: {
                read: {
                    url: getPageFxnGridAPI,
                    data: {
                        iEnvId: Env,
                        PageID: $("#pageDropDown").data("kendoDropDownList").value() === "" ? 0 : $("#pageDropDown").data("kendoDropDownList").value()
                    }
                }
            },
        },
        optionLabel: "ALL"
    });

 

    function loadFxnDesc1(e) {
        
        var parentPgId = $("#pageDropDown").val() === "" ? 0 : $("#pageDropDown").val();

        $("#functionsDropDown").val("").data("kendoDropDownList").text("");

        var opportunity = $("#functionsDropDown").data("kendoDropDownList");
        opportunity.dataSource.read({
            iEnvId: Env,
            PageID: parentPgId
        });
    }

    $scope.loadGridData = function () {
        var grid = $("#pageFxnPermissionsGrid").data("kendoGrid")
        grid.dataSource.read();
    }

    var preventActionPerm = false;
    var pageIdGrid = "";   

    $scope.pageFxnPermissionsGridOptions = jQuery.extend({}, commonLssService.lssGridConfig('LSS Page Permissions Grid Export', 'pageFxnPermissionsGrid'));
    $scope.pageFxnPermissionsGridOptions.pageable.pageSize = 5;
    $scope.pageFxnPermSource = new kendo.data.DataSource({
        transport: {
            parameterMap: function (options, operation) {
                if (operation !== "read" && options.models) {
                    return { models: kendo.stringify(options.models) };

                }

            },
            read: function (options) {
                
                var pId = $("#pageDropDown").data("kendoDropDownList").value() === "" ? "0" : $("#pageDropDown").data("kendoDropDownList").value();
                var fId = $("#functionsDropDown").data("kendoDropDownList").value() === "" ? "0" : $("#functionsDropDown").data("kendoDropDownList").value();

                $.ajax({
                    url: getPageFxnPermDataAPI,
                    dataType: "json",
                    data: {
                        iEnvId: Env,
                        PageId: pId, // Needs to be changed
                        FunctionId: fId, //  Needs to be changed
                    },
                    async: false,
                    cache: false,
                    success: function (result) {
                        options.success(result);
                    },
                    error: function (result) {
                        console.log(result)
                    }
                });
            },
            create: function (options) {
                preventActionPerm = false;
                PageIdC = $("#pagePermPage").data("kendoDropDownList").value();
                FunctionKeyC = $("#funcDDL").data("kendoDropDownList").value();
                FunctionDescC = $("#permDDL").data("kendoDropDownList").value();
                NewUserGroupId = $("#permDDL").data("kendoDropDownList").value();
                $.ajax({
                    url: insertUpdtDelFxnPermAPI,
                    data: {
                        iEnvId: Env,
                        FunctionId: "-1", //  Needs to be changed
                        PageId: PageIdC, // Needs to be changed
                        FunctionKey: FunctionKeyC,
                        FunctionDesc: FunctionDescC,
                        NewUserGroupId: NewUserGroupId,
                        EmployeeId: EmployeeId.toString(),
                        command: 'I'
                    },

                    async: false,
                    cache: false,
                    success: function (result) {
                        if (result == 2) {
                            bootbox.alert({
                                message: $scope.Labels.ErrorMsgDup,
                                title: "Error"
                            });
                        }
                        var grid = $("#pageFxnPermissionsGrid").data("kendoGrid");
                        grid.dataSource.read();

                    },
                    error: function (result) {

                    }
                });
            },
            update: function (options) {
                preventActionPerm = false;
                FunctionIdU = options.data.FunctionID;
                PageIdU = $("#pagePermPage").data("kendoDropDownList").value();
                FunctionKeyU = $("#funcDDL").data("kendoDropDownList").value();
                FunctionDescU = options.data.UserGroupID;
                NewUserGroupId= $("#permDDL").data("kendoDropDownList").value();


                $.ajax({
                    url: insertUpdtDelFxnPermAPI,
                    data: {
                        iEnvId: Env,
                        FunctionId: FunctionIdU, //  Needs to be changed
                        PageId: PageIdU, // Needs to be changed
                        FunctionKey: FunctionKeyU,
                        FunctionDesc: FunctionDescU,
                        NewUserGroupId: NewUserGroupId,
                        EmployeeId: EmployeeId.toString(),
                        command: 'U'
                    },
                    async: false,
                    cache: false,
                    success: function (result) {
                        if (result == 2) {
                            bootbox.alert({
                                message: "Record already exists in the Page Functions Table",
                                title: "Error"
                            });
                        }
                        var grid = $("#pageFxnPermissionsGrid").data("kendoGrid");
                        grid.dataSource.read();
                        if ($scope.$root.$$phase != '$apply' && $scope.$root.$$phase != '$digest') {
                            $scope.$apply();
                        }

                    },
                    error: function (result) {

                    }
                });
            }
        },
        schema: {
            model: {
                id: "FunctionID",
                fields: {
                    Page: {},
                    Function: {},
                    UserGroup: {},
                }
            }
        },

        pageSize: $scope.pageFxnPermissionsGridOptions.pageable.pageSize,

        requestStart: function (e) { //prevent grid navigation

            if (preventActionPerm) {
                e.preventDefault();
            }
        }
    });

    $scope.pageFxnPermissionsGridOptions.dataSource = $scope.pageFxnPermSource;
    $scope.pageFxnPermissionsGridOptions.toolbar = [{ name: "create", text: "",imageClass: "fa fa-plus-circle fa-2x fade1"  }];
    $scope.pageFxnPermissionsGridOptions.dataBound = datalength;
    $scope.pageFxnPermissionsGridOptions.autobind = true;
    $scope.pageFxnPermissionsGridOptions.editable = {
        mode: "inline",
        confirmation: false
    };

    $scope.pageFxnPermissionsGridOptions.saveChanges = function () {
        preventActionPerm = false;
    };
    $scope.pageFxnPermissionsGridOptions.cancel = function () {
        preventActionPerm = false;
        var grid = $("#pageFxnPermissionsGrid").data("kendoGrid");
        grid.dataSource.read();
    };

    $scope.pageFxnPermissionsGridOptions.edit = function (e) {
        preventActionPerm = true;
        if (e.model.isNew() == false) {
            //$scope.pageNameVal = e.model.Page.PageName.split("-")[0].toString();
            //$scope.pageNameVal = e.model.Page.PageName;
            $scope.fDesc = e.model.Function.FunctionDesc;

        }
        if (e.model.isNew() == true)
        {
            $("#funcId").val("-1");
        }
    }

    $scope.pageFxnPermissionsGridOptions.columns = [
               { field: "FunctionID", title: $scope.Labels.LabelFxnID, editor: funcIdEditor, attributes: { "class": "textalignright" } },
               { field: "Page.PageName", title: $scope.Labels.LabelPgName, template: "#=Page.PageName#", editor: pageNamePermEditor },
               { field: "Function.FunctionDesc", title: $scope.Labels.LabelFxnDesc, template: "#=Function.FunctionDesc#", editor: funcEditor },
               { field: "UserGroup.UserGroupCD", title: $scope.Labels.LabelPerm, template: "#=UserGroup.UserGroupCD#", editor: permEditor },
               { command: [{ name: "edit", text: { edit: " ", cancel: " ", update: " " } }, { text: " ", imageClass: "k-icon k-delete", click: deleteItem }], title: "" }
    ];

    function datalength(kendoEvent) {
        preventAction = false;
        commonLssService.CheckGrid('LSS Page Permissions Grid Export', 'pageFxnPermissionsGrid');
    }

    function deleteItem(e) {
        if (e)
            e.preventDefault();
        var dataItem = this.dataItem($(e.currentTarget).closest("tr"));
        bootbox.dialog({
            message: $scope.Labels.ErrorMsgDel.replace("FxnDesc", dataItem.Function.FunctionDesc),
            title: "Alert",
            buttons: {
                Yes: {
                    label: "Yes",
                    callback: function () {
                        var NewUserGroupIdD = dataItem.UserGroupID;
                        var FunctionIdD = dataItem.FunctionID;
                        var FunctionDescD = dataItem.UserGroupID;
                        $.ajax({
                            url: insertUpdtDelFxnPermAPI,
                            data: {
                                iEnvId: Env,
                                FunctionId: FunctionIdD, //  Needs to be changed
                                PageId: 0, // Needs to be changed
                                FunctionKey: "",
                                FunctionDesc: FunctionDescD,
                                NewUserGroupId: NewUserGroupIdD,
                                EmployeeId: EmployeeId.toString(),
                                command: 'D'

                            },
                            async: false,
                            cache: false,
                            success: function (result) {
                                var grid = $("#pageFxnPermissionsGrid").data("kendoGrid");
                                grid.dataSource.read();
                            },
                            error: function (result) {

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

    function pageNamePermEditor(container, options) {
        
        if (typeof options.model.Page.PageName == 'undefined')
            pageIdGrid = "";
        else
            pageIdGrid = options.model.Page.PageName.split("-")[0].toString();
        pageIdGrid1 = options.model.Page.PageName;



        $('<input id="pagePermPage" required validationMessage="Please select a Page name." name="' + options.field + '"/>')
                .appendTo(container)
                    .kendoDropDownList({
                        autoBind: true,
                        dataTextField: "PageName",
                        dataValueField: "PageID",
                        serverFiltering: true,
                        change: function () {
                            loadFxnDesc()
                        },
                        dataSource: {
                            transport: {
                                read: {
                                    url: getPageNamesAPI,
                                    data: {
                                        Envid: Env
                                    }
                                }
                            },
                        },
                        dataBound: function (e) {
                            setTimeout(function () {
                                $('#pagePermPage').data('kendoDropDownList').select(function (dataItem) {
                                    return dataItem.PageName === pageIdGrid1;
                                });
                                $('<span class="k-invalid-msg" data-for="' + options.field + '"></span>').appendTo(container);
                            });
                        }
                    });
    }

    function permEditor(container, options) {
        var userGroupId = parseInt(options.model.UserGroupID);
        $('<input id="permDDL" name="' + options.field + '"/>')
                .appendTo(container)
                    .kendoDropDownList({
                        autoBind: true,
                        dataTextField: "UserGroupCD",
                        dataValueField: "UserGroupID",
                        serverFiltering: true,
                        dataSource: {
                            transport: {
                                read: {
                                    url: getPermUsersAPI,
                                    data: {
                                        iEnvId: Env
                                    }
                                }
                            },
                        },
                        dataBound: function (e) {
                            setTimeout(function () {
                                $('#permDDL').data('kendoDropDownList').select(function (dataItem) {
                                    return dataItem.UserGroupID === userGroupId;
                                });
                            });
                        }
                    });
    }

    function funcEditor(container, options) {
        if (pageIdGrid == "") {
            $("#pagePermPage").data("kendoDropDownList").select(0);
            pageIdGrid = $("#pagePermPage").data("kendoDropDownList").value();
        }

        $('<input id="funcDDL" required validationMessage = "' + $scope.Labels.ErrorMsgFxnDesc + '" name="' + options.field + '"/>')
                       .appendTo(container)
                           .kendoDropDownList({
                               autoBind: true,
                               dataTextField: "FunctionDesc",
                               dataValueField: "FunctionKey",
                               serverFiltering: true,
                               dataSource: {
                                   transport: {
                                       read: {
                                           url: getPageFxnGridAPI,
                                           data: {
                                               iEnvId: Env,
                                               PageID: pageIdGrid
                                           }
                                       }
                                   },
                               },

                               dataBound: function (e) {
                                   if (this.dataSource._total == 0) {
                                       var State = $("#funcDDL").data("kendoDropDownList");
                                       State.dataSource.data([{ FunctionDesc: "NONE", FunctionKey: "" }]);
                                   }
                                   if (typeof $scope.fDesc == "undefined") {
                                       if ($('#funcDDL').data('kendoDropDownList').select() === -1) { //check whether any item is selected
                                           $('#funcDDL').data('kendoDropDownList').select(0);
                                       }
                                   }
                                   else {
                                       setTimeout(function () {
                                           $('#funcDDL').data('kendoDropDownList').select(function (dataItem) {
                                               return dataItem.FunctionDesc.trim().toUpperCase() === $scope.fDesc.trim().toUpperCase();
                                           });
                                       });
                                   }
                                   if ($('#funcDDL').data('kendoDropDownList').select() === -1) { //check whether any item is selected
                                       $('#funcDDL').data('kendoDropDownList').select(0);
                                   }
                               },

                           });
        $('<span id="errmsg" class="k-invalid-msg" data-for="' + options.field + '"></span>').appendTo(container);
    }


    function loadFxnDesc(e) {
        $("#errmsg").hide();
        var parentPgId = $("#pagePermPage").val() === "" ? 0 : $("#pagePermPage").val();

        $("#funcDDL").val("").data("kendoDropDownList").text("");

        var opportunity = $("#funcDDL").data("kendoDropDownList");
        opportunity.dataSource.read({
            iEnvId: Env,
            PageID: parentPgId
        });


    }

    function funcIdEditor(container, options) {
        $('<input id="funcId" style="background-color:aliceblue;" disabled class="k-textbox" name="' + options.field + '"/>')
                       .appendTo(container)
    }


}]);
