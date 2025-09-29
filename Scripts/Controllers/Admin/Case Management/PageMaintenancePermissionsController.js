lssMvcApp.controllerProvider.register("PageMaintenancePermissionCtrl", ['$scope', 'commonLssService', '$http', function ($scope, commonLssService, $http) {
    updateTokens();
    var Env = localStorageService.get("userProfileData").EnvId;
    var EmployeeID = localStorageService.get("userProfileData").EmployeeId;
    var objPageId = commonLssService.getLetterFormatState().Obj.PageId;
    $scope.objPageName = commonLssService.getLetterFormatState().Obj.PageName;
    var preventAction = false;
    $scope.Labels = commonLssService.getCurrentLabels();

    //Start: Data Source for View Only 
    var viewOnlyData = [{ text: 'Yes', value: '1' },
        { text: 'No', value: '0' }];
    // End


    $scope.pageMaintPermGridOptions = jQuery.extend({}, commonLssService.lssGridConfig('LSS Page Permissions Grid Export', 'pageMaintPermGrid'));

    $scope.pageMaintPermSource = new kendo.data.DataSource({
        transport: {
            parameterMap: function (options, operation) {
                if (operation !== "read" && options.models) {
                    return { models: kendo.stringify(options.models) };

                }
            },
            read: function (options) {
                $.ajax({
                    url: getPageMaintPermAPI,
                    dataType: "json",
                    data: {
                        iEnvId: Env,
                        PageId: objPageId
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
                preventAction = false;
                PageIDC = objPageId;
                UserGroupIDC = $("#UserGroupCdO").data("kendoDropDownList").value();
                intViewOnlyC = $("#viewO").data("kendoDropDownList").value();

                $.ajax({
                    url: insertPagePermDataAPI,
                    data: {
                        iEnvId: Env,
                        PageID: PageIDC,
                        UserGroupID: UserGroupIDC,
                        intViewOnly: intViewOnlyC,
                        EmployeeID: EmployeeID
                    },

                    async: false,
                    cache: false,
                    success: function (result) {
                        if (result == 0) {
                            bootbox.alert({
                                message: $scope.Labels.ErrorMsgDup,
                                title: "Error"
                            });
                        }
                        var grid = $("#pageMaintPermGrid").data("kendoGrid");
                        grid.dataSource.read();

                    },
                    error: function (result) {

                    }
                });
            },
            update: function (options) {
                preventAction = false;
                PagePermIdU = options.data.PagePermissionId;
                PageIDU = objPageId;
                UserGroupIDU = $("#UserGroupCdO").data("kendoDropDownList").value();
                intViewOnlyU = $("#viewO").data("kendoDropDownList").value();


                $.ajax({
                    url: updatePagePermDataAPI,

                    data: {
                        iEnvId: Env,
                        PagePermId: PagePermIdU,
                        PageID: PageIDU,
                        UserGroupID: UserGroupIDU,
                        intViewOnly: intViewOnlyU,
                    },
                    async: false,
                    cache: false,
                    success: function (result) {
                        if (result) {
                            bootbox.alert({
                                message: $scope.Labels.ErrorMsgDup,
                                title: "Error"
                            });
                        }
                        var grid = $("#pageMaintPermGrid").data("kendoGrid");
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
                id: "PagePermissionId",
                fields: {
                    UserGroupCdO: {}
                }
            }
        },

        pageSize: $scope.pageMaintPermGridOptions.pageable.pageSize,

        requestStart: function (e) { //prevent grid navigation

            if (preventAction) {
                e.preventDefault();
            }
        }
    });

    $scope.pageMaintPermGridOptions.dataSource = $scope.pageMaintPermSource;
    $scope.pageMaintPermGridOptions.toolbar = [{
        name: "create", text: "", imageClass: "fa fa-plus-circle fa-2x fade1"
    }];
    $scope.pageMaintPermGridOptions.dataBound = datalength;
    $scope.pageMaintPermGridOptions.autobind = true;
    $scope.pageMaintPermGridOptions.editable = {
        mode: "inline",
        confirmation: false
    };

    $scope.pageMaintPermGridOptions.saveChanges = function () {
        preventAction = false;
    };
    $scope.pageMaintPermGridOptions.cancel = function () {
        preventAction = false;
    };

    $scope.pageMaintPermGridOptions.edit = function (e) {
        preventAction = true;
        if (e.model.isNew() == false) {
            $scope.userGrpCdVal = e.model.UserGroupCdO.UserGroupCD;
            $scope.compTypeCdVal = e.model.CompanyTypeCD.substring(0, 1).toUpperCase();
        }

        $('#pageMaintPermGrid').delegate('tr:last .k-invalid', 'focusout', function () {
            //e.container.closest(".k-grid-content").css("overflow", "visible");
            e.container.closest(".k-grid-content").css("padding-bottom", "27px");
        });
    }

    $scope.pageMaintPermGridOptions.columns = [
               { field: "PagePermissionId", title: "PagePermissionId", menu: false, hidden: true },
               { field: "UserGroupCdO.UserGroupCD", title: $scope.Labels.LabelUserGrpCd, template: "#=UserGroupCdO.UserGroupCD#", editor: userGroupEditor },
               { field: "CompanyTypeCD", title: $scope.Labels.LabelcompTypeCd, editor: compTypeCdEditor },
               { field: "ViewOnly", title: $scope.Labels.Labelview, editor: viewOnlyEditor },
               { command: [{ name: "edit", text: { edit: " ", cancel: " ", update: " " } }, { text: " ", imageClass: "k-icon k-delete", click: deleteItem }], title: "" }
    ];


    function datalength(kendoEvent) {
        preventAction = false;
        commonLssService.CheckGrid('LSS Page Permissions Export Grid', 'pageMaintPermGrid');
    }

    function deleteItem(e) {
        if (e)
            e.preventDefault();
        var dataItem = this.dataItem($(e.currentTarget).closest("tr"));
        bootbox.dialog({
            message: $scope.Labels.MsgDeleteConf.replace("[UserGroupCd]", dataItem.UserGroupCdO.UserGroupCD),
            title: "Alert",
            buttons: {
                Yes: {
                    label: "Yes",
                    callback: function () {
                        var pagePermIdD = dataItem.PagePermissionId;
                        $.ajax({
                            url: deletePagePermDataAPI,
                            data: {
                                iEnvId: Env,
                                PagePermId: pagePermIdD
                            },
                            async: false,
                            cache: false,
                            success: function (result) {
                                var grid = $("#pageMaintPermGrid").data("kendoGrid");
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

    function viewOnlyEditor(container, options) {
        var viewOnly = options.model.ViewOnly;
        $('<input id="viewO" name="' + options.field + '"/>')
                      .appendTo(container)
                          .kendoDropDownList({
                              autoBind: true,
                              dataTextField: "text",
                              dataValueField: "value",
                              serverFiltering: true,
                              dataSource: {
                                  data: viewOnlyData
                              },
                              dataBound: function (e) {
                                  setTimeout(function () {
                                      $('#viewO').data('kendoDropDownList').select(function (dataItem) {
                                          return dataItem.text === viewOnly;
                                      });
                                  });
                                  if ($('#viewO').data('kendoDropDownList').select() === -1) { //check whether any item is selected
                                      $('#viewO').data('kendoDropDownList').select(0);
                                  }
                              }
                          })
    }

    function userGroupEditor(container, options) {
        var userGroupCd;
        if (options.model.UserGroupCdO != "") {
            userGroupCd = options.model.UserGroupCdO.UserGroupCD;
        }
        else {
            userGroupCd = 0;
        }
        var companyTypeCd="";
        if (typeof options.model.CompanyTypeCD !== "undefined")
         companyTypeCd = options.model.CompanyTypeCD.substring(0, 1).toUpperCase();
        $('<input id="UserGroupCdO" required name="' + options.field + '"/>')
                        .appendTo(container)
                            .kendoDropDownList({
                                autoBind: true,
                                dataTextField: "UserGroupCD",
                                dataValueField: "UserGroupID",
                                serverFiltering: true,
                                dataSource: {
                                    transport: {
                                        read: {
                                            url: getPageUserGroupCdAPI,
                                            data: {
                                                iEnvId: Env,
                                                PageId: "-1"
                                            }

                                        }
                                    },

                                    requestEnd: function (e) {

                                    }

                                },
                                dataBound: function (e) {
                                    if (typeof userGroupCd == "undefined" || typeof companyTypeCd == "undefined") {

                                        if ($('#UserGroupCdO').data('kendoDropDownList').select() === -1) { //check whether any item is selected
                                            $('#UserGroupCdO').data('kendoDropDownList').select(0);
                                        }

                                    }
                                    else {
                                        setTimeout(function () {
                                            $('#UserGroupCdO').data('kendoDropDownList').select(function (dataItem) {
                                                return (dataItem.UserGroupCD.substring(4, dataItem.UserGroupCD.length).toUpperCase() === userGroupCd.toUpperCase()) && (dataItem.UserGroupCD.substring(0, 1).toUpperCase() === companyTypeCd);
                                            });
                                        });
                                    }
                                }
                            });
    }

    function compTypeCdEditor(container, options) {
        $('<input id="docTypeId" style="background-color:aliceblue;" disabled class="k-textbox" name="' + options.field + '"/>')
                       .appendTo(container)
    }

    $scope.PageFunctions = function () {
        commonLssService.PanelId = 'PageMaintenance';
        commonLssService.SysName = "Page Maintenance";
    }

}]);