lssMvcApp.controllerProvider.register("PayeeEntitiesCtrl", ['$scope', 'commonLssService', '$http', '$state', function ($scope, commonLssService, $http, $state) {
    updateTokens();

    commonLssService.setTitle("Payee Entities");
    var Env = localStorageService.get("userProfileData").EnvId;
    var EmployeeId = localStorageService.get("userProfileData").EmployeeId;
    var ddlCatCd = '';
    var catCd = '';
    var preventAction = false;
    $scope.changeFlag = 0;

    //Start: Variables to be used for sending data in Insert
    var rmxEntityTblNameC = '';
    var dirOrAdmCdC = '';
    var catCdC = '';
    var subCatCdC = '';
    //End

    //Start: Variables to be used for sending data in update
    var rmxEntityIdU = 0;
    var rmxEntityTblNameU = '';
    var dirOrAdmCdU = '';
    var catCdU = '';
    var subCatCdU = '';
    //End

    //Start: JSON data for Law firm or Third Party Vendor
    var dataLT = [{ text: 'Law Firm', value: 'A' },
                  { text: 'Third Party Vendor', value: 'D' }];
    //End

    $scope.Labels = commonLssService.getCurrentLabels();

    $scope.payeeEntitiesGridOptions = jQuery.extend({}, commonLssService.lssGridConfig('LSS Payee Entities Export', 'payeeEntitiesGrid'));

    $scope.payeeEntitiesSource = new kendo.data.DataSource({
        transport: {
            parameterMap: function (options, operation) {
                if (operation !== "read" && options.models) {
                    return { models: kendo.stringify(options.models) };

                }

            },
            read: function (options) {
                $.ajax({
                    url: getPayeeEntitiesAPI,
                    dataType: "json",
                    data: {
                        envId: Env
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
                var item = options.data;
                rmxEntityTblNameC = item.RMX_ENTITY_TABLE_NAME;
                dirOrAdmCdC = $("#entityType").data("kendoDropDownList").value();
                catCdC = $("#CategoryCodes").data("kendoDropDownList").value();
                subCatCdC = $("#SubCategoryCodes").data("kendoDropDownList").value();

                $.ajax({
                    url: insertPayeeEntitiesAPI,
                    data: {
                        envId: Env,
                        rmxEntityTblName: rmxEntityTblNameC,
                        dirOrAdmCd: dirOrAdmCdC,
                        catCd: catCdC,
                        subCatCd: subCatCdC,
                        empId: EmployeeId
                    },
                    async: false,
                    cache: false,
                    success: function (result) {
                        var grid = $("#payeeEntitiesGrid").data("kendoGrid");
                        grid.dataSource.read();
                    },
                    error: function (result) {
                        if (result.responseText.indexOf("Violation of UNIQUE KEY constraint") !== -1 || result.responseText.indexOf("An error has occurred") !== -1) {
                            bootbox.alert({
                                message: "A Table name with " + rmxEntityTblNameC + " already exists.",
                                title: "Error"
                            });
                        }
                    }
                });
            },
            update: function (options) {
                preventAction = false;
                rmxEntityIdU = options.data.RMX_ENTITY_TABLE_ID;
                rmxEntityTblNameU = options.data.RMX_ENTITY_TABLE_NAME;
                dirOrAdmCdU = $("#entityType").data("kendoDropDownList").value();
                catCdU = $("#CategoryCodes").data("kendoDropDownList").value();
                subCatCdU = $("#SubCategoryCodes").data("kendoDropDownList").value();
      
                $.ajax({
                    url: updatePayeeEntitiesAPI,

                    data: {
                        envId: Env,
                        rmxEntityId: rmxEntityIdU,
                        rmxEntityTblName: rmxEntityTblNameU,
                        dirOrAdmCd: dirOrAdmCdU,
                        catCd: catCdU,
                        subCatCd: subCatCdU,
                        empId: EmployeeId
                    },
                    async: false,
                    cache: false,
                    success: function (result) {
                        var grid = $("#payeeEntitiesGrid").data("kendoGrid");
                        grid.dataSource.read();
                        $scope.$apply();
                    },
                    error: function (result) {
                        if (result.responseText.indexOf("Violation of UNIQUE KEY constraint") !== -1 || result.responseText.indexOf("An error has occurred") !== -1) {
                            bootbox.alert({
                                message: $scope.Labels.ErrorMsgDataExists.replace('[rmxEntityTblNameU]', rmxEntityTblNameU),
                                title: "Error"
                            });
                        }
                    }
                });

            },
        },
        schema: {
            model: {
                id: "RMX_ENTITY_TABLE_ID",
                fields: {
                    RMX_ENTITY_TABLE_ID: { type: "number" },
                    RMX_ENTITY_TABLE_NAME: { type: "string", validation: { maxlength: ValidateField, required: true, required: { message: $scope.Labels.ErrorMsgRMXTblReq } } },
                    ENTITY_TYPE: { type: "string", defaultValue: 'A' },
                    CategoryCodes: {},
                    SubCategoryCodes: {}
                }
            }
        },

        pageSize: $scope.payeeEntitiesGridOptions.pageable.pageSize,

        requestStart: function (e) { //prevent grid navigation

            if (preventAction) {
                e.preventDefault();
            }
        }
    });

    $scope.payeeEntitiesGridOptions.dataSource = $scope.payeeEntitiesSource;

    $scope.payeeEntitiesGridOptions.toolbar = [{ name: "create", text: "", imageClass: "fa fa-plus-circle fa-2x fade1" }];
    $scope.payeeEntitiesGridOptions.dataBound = datalength;
    $scope.payeeEntitiesGridOptions.autobind = true;
    $scope.payeeEntitiesGridOptions.editable = {
        mode: "inline",
        confirmation: false
    };


    $scope.payeeEntitiesGridOptions.saveChanges = function () {
        preventAction = false;
    };
    $scope.payeeEntitiesGridOptions.cancel = function () {
        preventAction = false;
    };

    $scope.payeeEntitiesGridOptions.columns = [
        { field: "RMX_ENTITY_TABLE_ID", title: "RMX_ENTITY_TABLE_ID", hidden: true, menu: false },
        {
            field: "RMX_ENTITY_TABLE_NAME", title: $scope.Labels.LabelRmxTblNm,
            minResizableWidth: 140
        },
        {
            field: "DIRECTORY_OR_ADMIN_CD", title: "DIRECTORY_OR_ADMIN_CD",
            hidden: true, menu: false
        },
        {
            field: "ENTITY_TYPE", title: $scope.Labels.LabelLfTpv, editor: entityTypeDropDownEditor,
            minResizableWidth: 140
        },
        {
            field: "CATEGORY_CD", title: "CATEGORY_CD", template: "#=CategoryCodes.CATEGORY_CD#",
            hidden: true, menu: false
        },
        {
            field: "CategoryCodes.CATEGORY_DESC", title: $scope.Labels.LabelCat, template: "#=CategoryCodes.CATEGORY_DESC#",
            editor: catCodesDropDownEditor,
            minResizableWidth: 140
        },
        {
            field: "SUB_CATEGORY_CD", title: "SUB_CATEGORY_CD", template: "#=SubCategoryCodes.SUB_CATEGORY_CD#",
            hidden: true, menu: false
        },
        {
            field: "SubCategoryCodes.SUB_CATEGORY_DESC", title: $scope.Labels.LabelSubCat, template: "#=SubCategoryCodes.SUB_CATEGORY_DESC#", editor: subCatCodesDropDownEditor,
            minResizableWidth: 140
        },
        {
            command: [{ name: "edit", text: { edit: " ", cancel: " ", update: " " } }, { text: " ", imageClass: "k-icon k-delete", click: deleteItem }],
            title: "", width: "100px", menu: false
        }
    ];

    function ValidateField(input) {
        if (input.is("[data-bind='value:RMX_ENTITY_TABLE_NAME']") && input.val().length > 50) {
            input.attr("data-maxlength-msg", $scope.Labels.ErrorMsgDataLen);
            return false;
        }
        return true;
    }


    function datalength(kendoEvent) {
        preventAction = false;
        commonLssService.CheckGrid('LSS Payee Entities Export', 'payeeEntitiesGrid');
    }

    function entityTypeDropDownEditor(container, options) {

        $('<input id="entityType" name="' + options.field + '"/>')
                        .appendTo(container)
                            .kendoDropDownList({
                                autoBind: true,
                                dataTextField: "text",
                                dataValueField: "value",
                                serverFiltering: true,
                                dataSource: {
                                    data: dataLT
                                },
                                dataBound: function (e) {
                                    setTimeout(function () {
                                        $('#entityType').data('kendoDropDownList').select(function (dataItem) {
                                            return dataItem.text === $scope.entityTypeValue;
                                        });
                                        if ($('#entityType').data('kendoDropDownList').select() === -1) { //check whether any item is selected
                                            $('#entityType').data('kendoDropDownList').select(0);
                                        }
                                    });
                                }
                            });
    }

    function catCodesDropDownEditor(container, options) {
        ddlCatCd = options.model.CategoryCodes.CATEGORY_CD;

        $('<input id="CategoryCodes" required validationMessage = "' + $scope.Labels.ErrorMsgCatReq + '" name="' + options.field + '"/>')
                        .appendTo(container)
                            .kendoDropDownList({
                                autoBind: true,
                                dataTextField: "CATEGORY_DESC",
                                dataValueField: "CATEGORY_CD",
                                serverFiltering: true,
                                change: function () {
                                    loadSubCatCodes()
                                },
                                dataSource: {
                                    transport: {
                                        read: {
                                            url: getPayeeCatCodesAPI,
                                            data: {
                                                Envid: Env
                                            }
                                        }
                                    },

                                    requestEnd: function (e) {
                                        e.response.unshift({
                                            CATEGORY_DESC: "Select the Category", CATEGORY_CD: ''
                                        });
                                    }
                                },

                                dataBound: function (e) {
                                    setTimeout(function () {
                                        $('#CategoryCodes').data('kendoDropDownList').select(function (dataItem) {
                                            return dataItem.CATEGORY_CD === $scope.catCdVal;
                                        });
                                        if ($('#CategoryCodes').data('kendoDropDownList').select() === -1) { //check whether any item is selected
                                            $('#CategoryCodes').data('kendoDropDownList').select(0);
                                        }
                                    });
                                }
                            });
        var tooltipElement = $('<span class="k-invalid-msg" data-for="' + options.field + '"></span>');
        tooltipElement.appendTo(container);

        //container.css("overflow", "visible");
        //container.closest(".k-grid-content").css("overflow", "visible");
    }

    function subCatCodesDropDownEditor(container, options) {
        if (ddlCatCd == undefined) {
            ddlCatCd = $("#CategoryCodes").data("kendoDropDownList").value();
        }

        $('<input id="SubCategoryCodes" required validationMessage="' + $scope.Labels.ErrorMsgSubCatReq + '" name="' + options.field + '"/>')
                        .appendTo(container)
                            .kendoDropDownList({
                                autoBind: true,
                                dataTextField: "SUB_CATEGORY_DESC",
                                dataValueField: "SUB_CATEGORY_CD",
                                serverFiltering: true,
                                dataSource: {
                                    transport: {
                                        read: {
                                            url: getPayeeSubCatCodesAPI,
                                            data: {
                                                Envid: Env,
                                                sCat: ddlCatCd
                                            }
                                        }
                                    },

                                    requestEnd: function (e) {
                                        if ($scope.noval !== 1) {
                                            if ($scope.changeFlag == 0) {
                                                e.response.unshift({
                                                    SUB_CATEGORY_DESC: "Select the Category first", SUB_CATEGORY_CD: ''
                                                });
                                            }
                                            else if ($scope.changeFlag == 1) {
                                                e.response.unshift({
                                                    SUB_CATEGORY_DESC: "Select the Sub Category", SUB_CATEGORY_CD: ''
                                                });
                                            }
                                            $scope.changeFlag = 0;
                                        }
                                        $scope.noval = 0;
                                    }

                                },
                                dataBound: function (e) {
                                    setTimeout(function () {
                                        $('#SubCategoryCodes').data('kendoDropDownList').select(function (dataItem) {
                                            return dataItem.SUB_CATEGORY_CD === $scope.subCatCdVal;
                                        });
                                        if ($('#SubCategoryCodes').data('kendoDropDownList').select() === -1) { //check whether any item is selected
                                            $('#SubCategoryCodes').data('kendoDropDownList').select(0);
                                        }
                                    });
                                }
                            });
        var tooltipElement = $('<span class="k-invalid-msg" data-for="' + options.field + '"></span>');
        tooltipElement.appendTo(container);
    }

    $scope.payeeEntitiesGridOptions.edit = function (e) {
        preventAction = true;
        $scope.entityTypeValue = e.model.ENTITY_TYPE;
        $scope.catCdVal = e.model.CategoryCodes.CATEGORY_CD;
        $scope.subCatCdVal = e.model.SubCategoryCodes.SUB_CATEGORY_CD;
        $scope.lFOrTpv = e.model.DIRECTORY_OR_ADMIN_CD;
        if (e.model.isNew() == false) {
            $scope.noval = 1;
        }

    }

    function loadSubCatCodes(e) {
        $scope.changeFlag = 1;
        var parentCatCd = $("#CategoryCodes").val();
        $("#SubCategoryCodes").val("").data("kendoDropDownList").text("");
        var opportunity = $("#SubCategoryCodes").data("kendoDropDownList");
        opportunity.dataSource.read({
            Envid: Env,
            sCat: parentCatCd
        });

    }

    function deleteItem(e) {
        if (e)
            e.preventDefault();
        var dataItem = this.dataItem($(e.currentTarget).closest("tr"));
        bootbox.dialog({
            message: $scope.Labels.MsgConfirmDelete,
            title: "Alert",
            buttons: {
                Yes: {
                    label: "Yes",
                    callback: function () {
                        var rxmEntityTblIdD = dataItem.RMX_ENTITY_TABLE_ID;
                        $.ajax({
                            url: deletePayeeEntitiesAPI,
                            data: {
                                envId: Env,
                                entityId: rxmEntityTblIdD

                            },
                            async: false,
                            cache: false,
                            success: function (result) {
                                var grid = $("#payeeEntitiesGrid").data("kendoGrid");
                                grid.dataSource.read();
                            },
                            error: function (result) {
                                if (result.responseText.indexOf("REFERENCE constraint") !== -1 || result.responseText.indexOf("An error has occurred") !== -1) {
                                    bootbox.alert({
                                        message: $scope.Labels.ErrorMsgRefKeyCons,
                                        title: "Error"
                                    });
                                }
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


}]);
