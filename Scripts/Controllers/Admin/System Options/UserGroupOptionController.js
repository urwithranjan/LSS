(function () {
    'use strict';
    lssMvcApp.controllerProvider.register('UserGroupOptionCtrl', UserGroupOptionCtrl);
    UserGroupOptionCtrl.$inject = ['$scope', 'commonLssService', '$stateParams', '$state'];
    function UserGroupOptionCtrl($scope, commonLssService, $stateParams, $state) {
        updateTokens();

        commonLssService.setTitle("User Groupt Options");
        var preventAction = false;
        var _envid = localStorageService.get("userProfileData").EnvId;
        var Empid = localStorageService.get("userProfileData").EmployeeId;        
        var UserGroupOptionLebel = commonLssService.getCurrentLabels();// Letter spacific Lebel        
        var LoadUserGroupOption = null;
        $scope.UserGroupOptionListGridOptions = jQuery.extend({}, commonLssService.lssGridConfig('LSS User Group Processing Option Grid Export', 'UserGroupOptionGrid'));// load Report
        var length;
        var data;
        //Bind Datasource
        $scope.LoadUserGroupOptionGrid = new kendo.data.DataSource({
            type: "json",
            transport: {
                read: function (options) {
                    $.ajax({
                        url: getUserGroupOptionsAPI,
                        dataType: "json",
                        data: {
                            envId: _envid,
                        },
                        async: false,
                        cache: false,
                        success: function (result) {
                            options.success(result);
                            LoadUserGroupOption = result;
                        },
                        error: function (result) {
                            alert(result);
                        }
                    });
                },
                update: function (options) {
                    preventAction = false;
                    $.ajax({
                        url: updateUserGroupOptionsAPI,
                        dataType: "json",
                        data: {
                            Envid: _envid,
                            Usergroupid: options.data.UserGroupId,
                            filtertypecd: options.data.FilterTypeCd,
                            Sofficeind: options.data.OfficeOnlyAccessInd,
                            empId: Empid,
                        },
                        async: false,
                        cache: false,
                        success: function (result) {
                            var grid = $("#UserGroupOptionGrid").data("kendoGrid");
                            grid.dataSource.read();

                        },
                        error: function (result) {

                        }
                    });
                },
                create: function (options) {
                    preventAction = false;
                    //   var accounttoadd = $("#UserGroupCd").data("kendoAutoComplete").value();
                    //var dataFromList = LoadUserGroupOption;

                    //for (var item in dataFromList) {
                    //    if (dataFromList[item].UserGroupCd == options.data.UserGroupCd) {
                    //        flag = false;
                    //        break;
                    //    }


                    //}

                    if (checkDuplicateGroupCd('Add', options.data.UserGroupCd, options.data.CompanyTypeCd)) {
                        $.ajax({
                            url: insertUserGroupOptionsAPI,
                            dataType: "json",
                            data: {
                                Envid: _envid,
                                companytypecd: options.data.CompanyTypeCd,
                                Usergroupid: options.data.UserGroupCd,
                                filtertypecd: options.data.FilterTypeCd,
                                Sofficeind: options.data.OfficeOnlyAccessInd,
                                empId: Empid
                            },
                            async: false,
                            cache: false,
                            success: function (result) {
                                var grid = $("#UserGroupOptionGrid").data("kendoGrid");
                                grid.dataSource.read();

                            },
                            error: function (result) {

                            }
                        });
                    }

                },
            },
            pageSize: $scope.UserGroupOptionListGridOptions.pageable.pageSize,
            schema: {
                model: {
                    id: "UserGroupId",
                    fields: {
                        UserGroupId: { editable: false, nullable: false, type: "number" },
                        CompanyTypeCd: { editable: true, nullable: false },
                        UserGroupCd: { editable: true, nullable: false },
                        FilterTypeCd: { editable: true, nullable: false, defaultValue: "X", maxlength: 1 },
                        OfficeOnlyAccessInd: { editable: true, nullable: false },

                    }
                }
            },
            requestStart: function (e) { //prevent grid navigation
                if (preventAction) {
                    e.preventDefault();
                }
            }
        });
        $scope.UserGroupOptionListGridOptions.dataSource = $scope.LoadUserGroupOptionGrid;
        //


        $scope.UserGroupOptionListGridOptions.columns = [{ field: "CompanyTypeDesc", title: UserGroupOptionLebel.userGroupgridtype, editor: CompanySelectionEditor, validation: { required: true } },
                                                       { field: "UserGroupCd", title: UserGroupOptionLebel.userGroupgridusergroup, editor: UserGroupDropDownEditor },
                                                       { field: "FilterTypeCd", title: UserGroupOptionLebel.filterType, editor: filtertypeEditor },
                                                       { field: "OfficeOnlyAccessInd", title: UserGroupOptionLebel.Officeonlyaccess, editor: officeaccessSelectionEditor },
                                                       {
                                                           command: [{ name: "edit", text: { edit: " ", cancel: " ", update: " " } },
                                                        {
                                                            name: "Delete", text: "", imageClass: "k-icon k-delete",
                                                            click: function (e) {  //add a click event listener on the delete button
                                                                event.preventDefault();
                                                                event.stopPropagation();
                                                                var selectedrow = $(e.currentTarget).closest("td").closest("tr");
                                                                var dataItem = $('#UserGroupOptionGrid').data('kendoGrid').dataItem(selectedrow);
                                                                bootbox.dialog({
                                                                    message: UserGroupOptionLebel.deleteConfirmation + " " + dataItem.UserGroupCd + "?",
                                                                    title: UserGroupOptionLebel.MsgTitle,
                                                                    buttons: {
                                                                        Yes: {
                                                                            label: "Yes",
                                                                            callback: function () {
                                                                                $.ajax({
                                                                                    url: deleteUserGroupOptionsAPI,
                                                                                    dataType: "json",
                                                                                    data: {
                                                                                        Envid: _envid,
                                                                                        Usergroupid: dataItem.UserGroupId
                                                                                    },
                                                                                    async: false,
                                                                                    cache: false,
                                                                                    success: function (result) {
                                                                                        if (result != "") {
                                                                                            bootbox.alert({ message: result, title: UserGroupOptionLebel.MsgTitle });
                                                                                        }
                                                                                        var grid = $("#UserGroupOptionGrid").data("kendoGrid");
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
                                                        }
                                                           ]
                                                       }
        ];
        $scope.UserGroupOptionListGridOptions.autoBind = true;
        $scope.UserGroupOptionListGridOptions.groupable = true;
        $scope.UserGroupOptionListGridOptions.editable = {
            mode: 'inline',
            confirmation: false,
            create: true,
        };//for inline editing
        $scope.UserGroupOptionListGridOptions.toolbar = [{ name: "create", text: "", imageClass: "fa fa-plus-circle fa-2x fade1" }];
        $scope.UserGroupOptionListGridOptions.edit = function (e) {
            preventAction = true;
            e.container.parent().find('.k-window-title').text(e.model.isNew() ? "Add" : "Edit");
            if (e.model.isNew()) {
                var dropdown = $("#UserGroupCd").data("kendoDropDownList");
                dropdown.enable(true);
            }
            else {
                var dropdown = $("#UserGroupCd").data("kendoDropDownList");
                dropdown.enable(false);
            }
        }
        $scope.UserGroupOptionListGridOptions.cancel = function (e) {
            preventAction = false;
        }

        $scope.UserGroupOptionListGridOptions.dataBound = function (e) {
            preventAction = false;
            length = e.sender.dataSource._data.length;
            data = e.sender.dataSource._data;
            commonLssService.CheckGrid('LSS User Group Processing Option Grid Export', 'UserGroupOptionGrid');
        }

        //Load UserGroup dropdown while adding 
        function UserGroupDropDownEditor(container, options) {

            var UserGroupCodesdatasource = null;
            $.ajax({
                url: getUserGroupCodesAPI,
                dataType: "json",
                data: {
                    envId: _envid,
                },
                async: false,
                cache: false,
                success: function (result) {
                    UserGroupCodesdatasource = result;
                },
                error: function (result) {
                }
            });

            $scope.UserGroupCodesdatasource = new kendo.data.DataSource({
                type: "json",
                data: UserGroupCodesdatasource
            });

            $('<input id="UserGroupCd" name="UserGroupCd"   data-bind="value:' + options.field + '"/>')
                .appendTo(container)
                .kendoDropDownList({
                    autoBind: true,
                    // enabled: $scope.disablegroupflag,
                    dataSource: $scope.UserGroupCodesdatasource,
                    dataTextField: "UserGroupCd",
                    dataValueField: "UserGroupCd",
                    //index: index

                });
            if (options.model.UserGroupId == 0) {
                //$scope.disablegroupflag = true;
                $("#UserGroupCd").data("kendoDropDownList").select(1);
                var dropdown = $("#UserGroupCd").data("kendoDropDownList");

                options.model.UserGroupCd = dropdown.value();
            }
            //else {
            //    $scope.disablegroupflag = false;

            //}

        }

        function filtertypeEditor(container, options) {
            $('<input type="text" class="k-input k-textbox k-valid" name="FilterTypeCd" data-bind="value:' + options.field + '" maxlength="1">')
         .appendTo(container)
        }

        //Load type while adding 
        function CompanySelectionEditor(container, options) {
            if (options.model.UserGroupId == 0) {
                $scope.disableCompanyflag = false;
                options.model.CompanyTypeCd = "D"
            }
            else
                $scope.disableCompanyflag = true;

            $('<label class="label-tmpl-radio">' +
                            '<label style="padding-left:3px"><input name="CompanyTypeCd" id="companytypeD" type="radio" ng-model="CompanyTypeCd" ng-disabled="disableCompanyflag" value="D"  checked=checked ng-change="companyTypeChange(' + "'D'" + ')" /> Division</label>' +
                            '<label><input style="margin-left:3px;" name="CompanyTypeCd" id="companytypeL" type="radio" ng-model="CompanyTypeCd" ng-disabled="disableCompanyflag" value="L" ng-change="companyTypeChange(' + "'L'" + ')" /> Lawfirm</label>' +
                        '</label>')
                .appendTo(container);

        }

        $scope.companyTypeChange = function (CompanyTypeCd) {

            if (CompanyTypeCd === "L") {
                $scope.disableOfficeOnly = true;
            }
            else
                $scope.disableOfficeOnly = false;

            $('input:radio[id=N]').prop('checked', true);

        }

        //Load LOB dropdown while adding 
        function officeaccessSelectionEditor(container, options) {
            if (options.model.UserGroupId == 0) {
                options.model.OfficeOnlyAccessInd = "N"
            }

            if (options.model.CompanyTypeCd === "L")
                $scope.disableOfficeOnly = true;
            else
                $scope.disableOfficeOnly = false;

            $('<label class="label-tmpl-radio">' +
                            '<label style="padding-left:3px"><input name="OfficeOnlyAccessInd" id="Y" type="radio" ng-model="OfficeOnlyAccessInd" ng-disabled="disableOfficeOnly" value="Y" /> Yes</label> ' +
                            '<label><input name="OfficeOnlyAccessInd" id="N" type="radio" ng-model="OfficeOnlyAccessInd" ng-disabled="disableOfficeOnly" value="N"  /> No</label>' +
                        '</label>')
                .appendTo(container);
        }

        function checkDuplicateGroupCd(event, UserGroupCd, CompanyTypeCd) {
            for (var i = 0; i < length; i++) {
                if (data[i].UserGroupCd.toUpperCase() == UserGroupCd.toUpperCase() && data[i].CompanyTypeCd.toUpperCase() == CompanyTypeCd.toUpperCase() && data[i].dirty == false) {
                    bootbox.alert({ message: UserGroupOptionLebel.duplicateusergrop1 + " " + UserGroupCd + " " + UserGroupOptionLebel.duplicateusergrop2, title: UserGroupOptionLebel.MsgTitle });
                    return false;
                    break;
                }
            }
            return true;

        }

    }

})();
