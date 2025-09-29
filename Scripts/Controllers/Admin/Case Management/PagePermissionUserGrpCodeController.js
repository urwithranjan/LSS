lssMvcApp.controllerProvider.register("PagePermissionUserGrpCodeCtrl", ['$scope', 'commonLssService', '$http', function ($scope, commonLssService, $http) {
    updateTokens();
    var EnvId = localStorageService.get("userProfileData").EnvId;
    var EmployeeID = localStorageService.get("userProfileData").EmployeeId;
    $scope.Labels = commonLssService.getCurrentLabels();
    var preventAction = false;
    $scope.showGrid = false;

    $scope.UserGroupCodeDataSource = new kendo.data.DataSource({
        transport: {
            read: function (options) {

                $.ajax({
                    url: getUserGroupCodeAPI,
                    dataType: "json",
                    data: {
                        envId: EnvId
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
        }
    });

    $("#UserGroupCodeDropDown").kendoDropDownList({
        dataSource: $scope.UserGroupCodeDataSource,
        dataTextField: "UserGroupDesc",
        dataValueField: "UserGroupCd",
        change: onChange,
    });


    $("#UserGroupCodeDropDown").getKendoDropDownList().dataSource.insert({
        "UserGroupDesc": "Select User Group", "UserGroupCd": "0"
    })

    $("#UserGroupCodeDropDown").data("kendoDropDownList").text("Select User Group");

    function onChange() {

        preventAction = false;
        var userGropuCodeID = $('#UserGroupCodeDropDown').data("kendoDropDownList").value();
        if (userGropuCodeID != '0') {
            $scope.showGrid = true;
            $scope.PagePermissionUGroupGridDataSource.read();
            $scope.PagePermissionUGroupGrid.setDataSource($scope.PagePermissionUGroupGridDataSource);
            $scope.PagePermissionUGroupGrid.dataSource.page(1);
            $("#PagePermissionUGroupGrid").show();
        }
        else if (userGropuCodeID == '0') {

            $("#PagePermissionUGroupGrid").hide();
        }
    };

    $scope.PagePermissionUGroupGridOptions = jQuery.extend({}, commonLssService.lssGridConfig('LSS Page permission By User Group Code Data Grid Export', 'PagePermissionUGroupGrid'));

    $scope.PagePermissionUGroupGridDataSource = new kendo.data.DataSource({
        transport: {
            parameterMap: function (options, operation) {
                if (operation !== "read" && options.models) {
                    return { models: kendo.stringify(options.models) };
                }

            },
            read: function (options) {
                var userGropuCodeID = $('#UserGroupCodeDropDown').data("kendoDropDownList").value();
                var userGropuCodeText = $('#UserGroupCodeDropDown').data("kendoDropDownList").text();
                if (userGropuCodeID !== 0)
                    var userGropuCode = userGropuCodeText.split("-").pop();
                
                var sortingOrderArr = [];
                if (typeof options.data.sort !== 'undefined' && options.data.sort.length != 0) {
                    sortingOrderArr = [{ Sequence: 1, SortOrder: options.data.sort[0].dir, InvoiceKey: $scope.GridSortData.filter(obj => obj.key == options.data.sort[0].field)[0].Value }];
                }

                $scope.gridFilterData = [];                
                if (options.data.filter != undefined && options.data.filter.filters.length != 0) {
                    $scope.gridFilterData = $scope.filterColumn(options.data.filter);
                }
                $.ajax({
                    url: getUserGroupDetailDataAPI,
                    dataType: "json",
                    data: {
                        envId: EnvId,
                        userGroupID: userGropuCodeID,
                        userGroupCd: userGropuCode,
                        sortOrder: sortingOrderArr,
                        filterData: $scope.gridFilterData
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
                var userGrpCdU = $("#UserGroupCode").data("kendoDropDownList").text().trim().split('-')[0].toString();
                var pageIdU = $("#PageName").data("kendoDropDownList").text().trim().split('-')[0].toString();
                if (!IsDuplicateRow(userGrpCdU, pageIdU, -1)) {
                    $.ajax({
                        url: insertUpdateDeleteUserGroupCodeAPI,
                        data: {
                            envId: EnvId,
                            pagePermissionId: -1,
                            userGroupID: userGrpCdU,
                            pageId: pageIdU,
                            sflag: "I",
                            userId: EmployeeID
                        },

                        async: false,
                        cache: false,
                        success: function (result) {

                            var grid = $("#PagePermissionUGroupGrid").data("kendoGrid");
                            grid.dataSource.read();

                        },
                        error: function (result) {

                        }
                    });
                }
            },
            update: function (options) {
                preventAction = false;
                var userGrpCdU = $("#UserGroupCode").data("kendoDropDownList").text().trim().split('-')[0].toString();
                var pageIdU = $("#PageName").data("kendoDropDownList").text().trim().split('-')[0].toString();

                if (!IsDuplicateRow(userGrpCdU, pageIdU, options.data.PagePermissionID)) {
                    $.ajax({

                        url: insertUpdateDeleteUserGroupCodeAPI,
                        dataType: "json",
                        data: {
                            envId: EnvId,
                            pagePermissionId: options.data.PagePermissionID,
                            userGroupID: userGrpCdU,
                            pageId: pageIdU,
                            sflag: "U",
                            userId: EmployeeID
                        },
                        async: false,
                        cache: false,
                        success: function (result) {
                            var grid = $("#PagePermissionUGroupGrid").data("kendoGrid");
                            grid.dataSource.read();
                        },
                        error: function (result) {
                            alert(result);
                        }
                    });
                }
            }
        },
        schema: {
            model: {
                id: "PagePermissionID",
                fields: {
                    UserGroupVM: {},
                    PageName: {}
                }
            }
        },
        serverSorting: true,
        serverFiltering: true,
        pageSize: $scope.PagePermissionUGroupGridOptions.pageable.pageSize,
        requestStart: function (e) { //prevent grid navigation
            if (preventAction) {
                e.preventDefault();
            }
        }
    });
    $scope.PagePermissionUGroupGridOptions.dataSource = $scope.PagePermissionUGroupGridDataSource;
    $scope.PagePermissionUGroupGridOptions.toolbar = [{
        name: "create", text: "", imageClass: "fa fa-plus-circle fa-2x fade1"
    }];
    $scope.PagePermissionUGroupGridOptions.dataBound = datalength;
    $scope.PagePermissionUGroupGridOptions.autobind = true;
    $scope.PagePermissionUGroupGridOptions.editable = {
        mode: "inline",
        confirmation: false
    };
    $scope.PagePermissionUGroupGridOptions.edit = function (e) {
        preventAction = true;
        $scope.pageIDVal = e.model.PageName.PageName;
        $scope.userGroupID = e.model.UserGroupVM.UserGroupDesc;

    }
    $scope.PagePermissionUGroupGridOptions.cancel = function (e) {
        preventAction = false;
    }
    //$scope.PagePermissionUGroupGridOptions.dataBound = function (e) {
    //    preventAction = false;
    //}
    $scope.PagePermissionUGroupGridOptions.columns = [
                { field: "PagePermissionID", title: "PagePermissionID", hidden: true, menu: false },
                { field: "UserGroupVM.UserGroupDesc", title: $scope.Labels.UserGroupCode, template: "#=UserGroupVM.UserGroupDesc#", editor: userGroupEditor },
                { field: "PageKey", title: $scope.Labels.PageKey, editor: pageKeyEditor },
                { field: "PageName.PageName", title: $scope.Labels.PageName, template: "#=PageName.PageName#", editor: pageNameEditor },
                { field: "SubLabel", title: $scope.Labels.MenuLabel, editor: menulabelEditor },
                 { field: "MenuSubLabel", title: $scope.Labels.MenuSubLabel, editor: menuSubLabelEditor },
                { command: [{ name: "edit", text: { edit: " ", cancel: " ", update: " " } }, { text: " ", imageClass: "k-icon k-delete", click: deleteItem }], title: "", width: "100px" }
    ];

    function datalength(kendoEvent) {
        commonLssService.CheckGrid('LSS Page Permissions By User Group Code Grid Export', 'PagePermissionUGroupGrid');
        preventAction = false;
    }

    function deleteItem(e) {

        if (e)
            e.preventDefault();
        var dataItem = this.dataItem($(e.currentTarget).closest("tr"));
        bootbox.dialog({
            message: $scope.Labels.ErrorMsgDel.replace("[PageKey]", dataItem.PageKey),
            title: "Question",
            buttons: {
                Yes: {
                    label: "Yes",
                    callback: function () {
                        $.ajax({
                            url: insertUpdateDeleteUserGroupCodeAPI,
                            dataType: "json",
                            data: {
                                envId: EnvId,
                                pagePermissionId: dataItem.PagePermissionID,
                                userGroupID: -1,
                                pageId: -1,
                                sflag: "D",
                                userId: -1

                            },
                            async: false,
                            cache: false,
                            success: function (result) {
                                var grid = $("#PagePermissionUGroupGrid").data("kendoGrid");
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

    function pageNameEditor(container, options) {
        $('<input id="PageName" required  name="' + options.field + '"/>')
                        .appendTo(container)
                            .kendoDropDownList({
                                autoBind: false,
                                dataTextField: "PageName",
                                //dataValueField: "PageID",
                                serverFiltering: true,
                                dataSource: {
                                    transport: {
                                        read: {
                                            url: getPageDataForUserGrpAPI,
                                            data: {
                                                iEnvId: EnvId
                                            }
                                        }
                                    },

                                },
                                dataBound: function (e) {
                                    if (typeof $scope.pageIDVal == "undefined") {
                                        if (this.select() === -1) { //check whether any item is selected
                                            this.select(0);
                                        }
                                    }
                                    else {
                                        var length = e.sender.dataSource._data.length;
                                        var data = e.sender.dataSource._data;
                                        var i = 0;
                                        for (i = 0; i < length; i++) {
                                            if ($scope.pageIDVal.trim().split('-')[0].toString() === data[i].PageName.trim().split('-')[0].toString()) {
                                                $("#PageName").data("kendoDropDownList").text(data[i].PageName);
                                                break;
                                            }
                                        }

                                    }
                                }

                            })
        $('<span class="k-invalid-msg" data-for="' + options.field + '"></span>').appendTo(container);

    }

    function userGroupEditor(container, options) {
        $('<input id="UserGroupCode"  required  name="' + options.field + '"/>')
                        .appendTo(container)
                            .kendoDropDownList({
                                autoBind: true,
                                dataTextField: "UserGroupDesc",
                                dataValueField: "UserGroupCd",
                                serverFiltering: true,
                                dataSource: {
                                    transport: {
                                        read: {
                                            url: getUserGroupCodeAPI,
                                            data: {
                                                envId: EnvId
                                            }
                                        }
                                    },

                                },
                                dataBound: function (e) {
                                    $("#UserGroupCode").data("kendoDropDownList").value($("#UserGroupCodeDropDown").data("kendoDropDownList").value());
                                    var dropdownlist = $("#UserGroupCode").data("kendoDropDownList");
                                    dropdownlist.enable(false);
                                },

                            })
    }

    function pageKeyEditor(container, options) {
        $('<input id="pageKeyId" style="background-color:aliceblue;" disabled class="k-textbox" name="' + options.field + '"/>')
                       .appendTo(container)
    }

    function menulabelEditor(container, options) {
        $('<input id="menulabelId" style="background-color:aliceblue;" disabled class="k-textbox" name="' + options.field + '"/>')
                       .appendTo(container)
    }

    function menuSubLabelEditor(container, options) {
        $('<input id="menuSubLabelId" style="background-color:aliceblue;" disabled class="k-textbox" name="' + options.field + '"/>')
                       .appendTo(container)
    }

    function IsDuplicateRow(userGrpCdDup, pageIdDup, pagePermIdD) {

        $.ajax({
            url: checkDupForPagePermUsGrpAPI,
            data: {
                envId: EnvId,
                userGroupID: userGrpCdDup,
                pageId: pageIdDup,
                pagePermissionId: pagePermIdD,
            },
            async: false,
            cache: false,
            success: function (result) {
                if (result === true) {
                    bootbox.alert({
                        message: $scope.Labels.ErrorMsgDup, title: "Error"
                    });
                }
                console.log(result);
                Result = result
            },
            error: function (result) {

            }
        });
        return Result;
    }
    $scope.GridSortData = [
        {
            key: "PagePermissionID", Value: "page_permission_id"
        },
        {
            key: "UserGroupVM.UserGroupDesc", Value: "user_group_cd"
        },
        {
            key: "PageKey", Value: "page_key"
        },
        {
            key: "PageName.PageName", Value: "page_name"
        },
        {
            key: "SubLabel", Value: "menu_label"
        },
        {
            key: "MenuSubLabel", Value: "menu_sub_label"
        }
    ];

    $scope.filterColumn = function (data) {
        var gridFilter = [];
        if (data) {
            if (data.filters.length > 0) {
                $.each(data.filters, function (field, fValue) {
                    var field = $scope.GridSortData.filter(obj => obj.key == fValue['field'])[0].Value;
                    if ((data.filters[0].field == "FileDate") || data.filters[0].field == "LatestInvoiceDate" || ((data.filters[0].field == "TrialDate")) || ((data.filters[0].field == "EffectiveDate"))) {
                        data.filters[0].value = kendo.toString(kendo.parseDate(data.filters[0].value, "yyyy/MM/ddTHH:mm:ss"), "MM/dd/yyyy");
                    }
                    gridFilter.push({ field: field, operators: fValue['operator'], value: fValue['value'] });
                });
            }
            return gridFilter;
        }
        return null;
    };
}]);