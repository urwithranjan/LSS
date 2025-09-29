(function () {
    'use strict';
    lssMvcApp.controllerProvider.register('MatterManagerCtrl', MatterManagerCtrl);
    MatterManagerCtrl.$inject = ['$scope', 'commonLssService'];
    function MatterManagerCtrl($scope, commonLssService) {
        updateTokens();
        commonLssService.setTitle("Matter Manager");
        var _envid = localStorageService.get("userProfileData").EnvId;
        var Empid = localStorageService.get("userProfileData").EmployeeId;
        $scope.Labels = commonLssService.getCurrentLabels();
        var preventAction = false;
        $scope.header = $scope.Labels.MatterManageementHeading;
        var SubEditable = '';
        $scope.SelectedDivId = 0;
        $scope.AssignLettersListGridOptions = jQuery.extend({}, commonLssService.lssGridConfig('LSS Matter Manager Grid Export', 'AssignLettersListGrid'));

        $scope.LoadAssignLettersGrid = new kendo.data.DataSource({
            type: "json",
            transport: {
                read: function (options) {
                    $.ajax({
                        url: getAllAssignLettersAPI,
                        dataType: "json",
                        data: {
                            Envid: _envid,
                        },
                        async: false,
                        cache: false,
                        success: function (result) {
                            options.success(result);
                        },
                        error: function (result) {
                            alert(result);
                        }
                    });
                },
                destroy: function (options) {
                    options.data.SubEditable = '';
                    EditAssgnLetterVariation(options, 'D');

                },
                update: function (options) {
                    preventAction = false;
                    options.data.LetterTypeLobId = 0;
                    options.data.LetterTypeId = options.data.LetterTypeName;
                    options.data.LineofBusinessCode = options.data.LineofBusinessDesc;
                    options.data.DivisionId = options.data.CompanyName;
                    options.data.SubEditable = $("#SubEditable").data("kendoDropDownList").value();
                    if (options.LetterTypeId != "") {
                        EditAssgnLetterVariation(options.data, 'I');
                    }
                    else {
                        showLssNotification("", $scope.Labels.recordexistforLetter, 'warning');
                    }
                },
            },
            pageSize: $scope.AssignLettersListGridOptions.pageable.pageSize,
            schema: {
                model: {
                    id: "",
                    fields: {
                        LetterTypeName: { editable: true, nullable: false },
                        LineofBusinessDesc: { editable: true, nullable: false },
                        DivOffice: { editable: true, nullable: false },
                        CompanyName: { editable: true, nullable: false },
                        SubEditable: { editable: true, nullable: false },
                        LetterTypeLobId: { editable: false, nullable: false },
                        DivisionId: { editable: false, nullable: false },
                        LineofBusinessCode: { editable: false, nullable: false },
                        DivOfficeID: { editable: false, nullable: false },
                        AttorneyType: { editable:true, nullable:false }
                    }
                }
            },

            requestStart: function (e) {
            if (preventAction) {
                e.preventDefault();
            }
        }
        });

        $scope.AssignLettersListGridOptions.dataSource = $scope.LoadAssignLettersGrid;
        $scope.AssignLettersListGridOptions.columns = [{ field: "LetterTypeName", title: $scope.Labels.LetterTypeName, editor: LetterTypeDropDownEditor, validation: { required: true } },
                                                       { field: "CompanyName", title: $scope.Labels.CompanyName, editor: CompanyNameDropDownEditor },
                                                       { field: "LineofBusinessDesc", title: $scope.Labels.LineofBusinessDesc, editor: LOBDropDownEditor },
                                                       { field: "DivOffice", title: $scope.Labels.lblDivisionOffice, editor: DivOfcDropDownEditor },
                                                       /*{ field: "AttorneyType", title: 'Attorney Type', hidden: true, menu: false, editor: AttorneyTypeDropDownEditor },*/
                                                       { field: "SubEditable", title: $scope.Labels.SubjectEditable, editor: SubjectEditable },
                                                       { template: "<button kendo-button ng-click='viewPara(#=LetterTypeLobId#)' class='mdi saveclass mdi-18px mdi-file-find' ng-show='#=LetterTypeLobId!=''#'  ng-cloak </button>"  },
                                                       { command: [{ name: "edit", text: { edit: " ", cancel: " ", update: " " } },
                                                        {  name: "Delete", text: "", imageClass: "k-icon k-delete",
                                                            click: function (e) { 
                                                                e.preventDefault();
                                                                e.stopPropagation();
                                                                var selectedrow = $(e.currentTarget).closest("td").closest("tr");
                                                                var dataItem = $('#AssignLettersListGrid').data('kendoGrid').dataItem(selectedrow);
                                                                bootbox.dialog({
                                                                    message: $scope.Labels.DeleteConfirmaation,
                                                                    title: $scope.Labels.MsgTitle,
                                                                    buttons: {
                                                                        Yes: {  label: "Yes", callback: function () { EditAssgnLetterVariation(dataItem, 'D'); }  },
                                                                        NO: { label: "No" }
                                                                    }
                                                                });
                                                            }
                                                        }]}  ];
        $scope.AssignLettersListGridOptions.autoBind = true;
        $scope.AssignLettersListGridOptionsscrollable = false;

        $scope.AssignLettersListGridOptions.editable = {
            mode: 'inline',
            confirmation: false,
            create: true,
        };

        $scope.AssignLettersListGridOptions.toolbar = [{ name: "create", text: "", imageClass: "fa fa-plus-circle fa-2x fade1" }];

        $scope.AssignLettersListGridOptions.edit = function (e) {
            preventAction = true;
            e.container.parent().find('.k-window-title').text(e.model.isNew() ? "Add" : "Edit")
        }

        $scope.AssignLettersListGridOptions.dataBound = function (e) {
            preventAction = false;
            $(".k-delete").unbind('click');
            commonLssService.CheckGrid('LSS Matter Manager Grid Export', 'AssignLettersListGrid');
            $(".k-grid-edit").css('display', 'none');
            $(".k-delete").bind('click', function (event) {
                event.preventDefault();
                var selectedrow = $(event.currentTarget).closest("td").closest("tr");
                var dataItem = $('#AssignLettersListGrid').data('kendoGrid').dataItem(selectedrow);
                bootbox.dialog({
                    message: $scope.Labels.DeleteConfirmaation,
                    title: $scope.Labels.MsgTitle,
                    buttons: {
                        Yes: {
                            label: "Yes",
                            callback: function () {
                                EditAssgnLetterVariation(dataItem, 'D');
                            }
                        },
                        NO: {
                            label: "No"
                        }
                    }
                });

                $scope.AssignLettersListGridOptions.dataSource.read();
            });
        }

        $scope.AssignLettersListGridOptions.saveChanges = function () {
            preventAction = false;
        };
        $scope.AssignLettersListGridOptions.cancel = function () {
            preventAction = false;
        };

        //Load Letter type dropdown while adding 
        function LetterTypeDropDownEditor(container, options) {
            $scope.isHideviewpara = false;
            var letterDatasouce = null;
            $.ajax({
                url: getLetterTypesAPI,
                dataType: "json",
                data: {
                    Envid: _envid,
                },
                async: false,
                cache: false,
                success: function (result) {
                    letterDatasouce = result;
                },
                error: function (result) {
                }
            });

            $scope.letterDatasource = new kendo.data.DataSource({
                type: "json",
                data: letterDatasouce
            });

            $('<input  id="LetterType" data-text-field="LetterTypeName" name="LetterTypeName"  required data-required-msg="Please Select a Letter type" data-value-field="LetterTypeId" data-bind="value:' + options.field + '"/>')
                .appendTo(container)
                .kendoDropDownList({
                    autoBind: true,
                    placeholder: "Select Letter Type",
                    dataSource: $scope.letterDatasource,
                    dataTextField: "LetterTypeName",
                    dataValueField: "LetterTypeId",
                    optionLabel: "-Select Letter Type-",
                    dataBound : function(e) {
                        e.sender.trigger("change");
                    },
                    change: function (e) {
                      var  SubEditableobj = $("#SubEditable").data("kendoDropDownList");
                      if (SubEditableobj != null) {
                            if (this.value() === '1') {
                                SubEditableobj.readonly(false);
                            }
                            else {
                                SubEditableobj.value('N');
                                SubEditableobj.readonly(true);
                            }
                        }
                      if ($scope.$root.$$phase != '$apply' && $scope.$root.$$phase != '$digest') {
                          $scope.$apply();
                      }

                    }
                });
            $('<span class="k-invalid-msg" data-for="LetterTypeName"></span>').appendTo(container);
             $("#LetterType").data('kendoDropDownList').select(1);
        }

        //// ------------ Attorney Type Dropdown ----------------------
        function AttorneyTypeDropDownEditor(container, options) {
            var AttorneyTypeDS = null;
            $.ajax({
                url: GetAttorneyTypesAPI,
                dataType: "json",
                data: { EnvId: _envid },
                async: false,
                cache: false,
                success: function (result) {
                    result.unshift({ "AttorneyTypeCode": 0, "AttorneyTypeDesc": "All" });
                    AttorneyTypeDS = result;
                },
                error: function (result) {
                    debugger;
                }
            });

            $scope.AttorneyTypeDS = new kendo.data.DataSource({
                type: "json",
                data: AttorneyTypeDS
            });

            $('<input id="cboAttorneyType" name="cboAttorneyType" data-text-field="AttorneyTypeDesc" required data-required-msg="Please select attorney type" data-value-field="AttorneyTypeCode"  data-bind="value:' + options.field + '"/>')
                .appendTo(container)
                .kendoComboBox({
                    autoBind: true,
                    placeholder: "Select Attorney Type",
                    dataSource: $scope.AttorneyTypeDS,
                    dataTextField: "AttorneyTypeDesc",
                    dataValueField: "AttorneyTypeCode",
                    index: 1
                });

            if ($scope.$root.$$phase != '$apply' && $scope.$root.$$phase != '$digest') { $scope.$apply(); }

            $('<span class="k-invalid-msg" data-for="cboAttorneyType"></span>').appendTo(container);
        }
      
        //Load division dropdown while adding 
        function CompanyNameDropDownEditor(container, options) {

            var CompanyNameDatasouce = null;
            $.ajax({
                url: getDivisionsAPI,
                dataType: "json",
                data: {
                    Envid: _envid,
                    Empid: Empid
                },
                async: false,
                cache: false,
                success: function (result) {
                    result.unshift({ "DivisionId": 0, "CompanyName": "All" });
                    CompanyNameDatasouce = result;
                },
                error: function (result) {
                }
            });

            $scope.CompanyNameDatasouce = new kendo.data.DataSource({
                type: "json",
                data: CompanyNameDatasouce
            });


            $('<input id="CmbCompany" name="CmbCompany" data-text-field="CompanyName" required data-required-msg="Please Select a Division" data-value-field="DivisionId"  data-bind="value:' + options.field + '"/>')
                .appendTo(container)
                .kendoComboBox({
                    autoBind: true,
                    placeholder: "--Select Division--",
                    dataSource: $scope.CompanyNameDatasouce,
                    dataTextField: "CompanyName",
                    dataValueField: "DivisionId",
                    index: 1
                });
            if ($scope.$root.$$phase != '$apply' && $scope.$root.$$phase != '$digest') {
                $scope.$apply();
            }
            $('<span class="k-invalid-msg" data-for="CmbCompany"></span>').appendTo(container);
        }

        function SubjectEditable(container, options) {
           
            $scope.SubEditableDatasouce = new kendo.data.DataSource({
                type: "json",
                data: [{ "key": 'N', "value": "N" },{ "key": 'Y', "value": "Y" }]
            });


            $('<input id="SubEditable" data-bind="value:' + options.field + '"/>')
                .appendTo(container)
                .kendoDropDownList({
                    autoBind: false,
                    dataTextField: "value",
                    dataValueField: "key",
                    serverFiltering: true,
                    dataSource: $scope.SubEditableDatasouce,
                    dataBound: function (e) {
                        $("#SubEditable").data("kendoDropDownList").value('Y');
                        $("#SubEditable").data("kendoDropDownList").readonly(true);
                        if ($scope.$root.$$phase != '$apply' && $scope.$root.$$phase != '$digest') {
                            $scope.$apply();
                        }

                    }
                });
        }


        

        //Load LOB dropdown while adding 
        function LOBDropDownEditor(container, options) {
            var LOBDropDatasouce = null;
            $.ajax({
                url: getLineofBusinessCodesAPI,
                dataType: "json",
                data: {
                    Envid: _envid
                },
                async: false,
                cache: false,
                success: function (result) {
                    result.unshift({ "LineofBusinessCode": "All", "LineofBusinessDesc": "All" });
                    LOBDropDatasouce = result;

                },
                error: function (result) {
                    alert(result);
                }
            });

            $scope.LOBDropDatasouce = new kendo.data.DataSource({
                type: "json",
                data: LOBDropDatasouce
            });


            $('<input id="cmbLOB" name="cmbLOB" data-text-field="LineofBusinessDesc" data-value-field="LineofBusinessCode" required data-required-msg="Please Select a LOB" data-bind="value:' + options.field + '"/>')
                .appendTo(container)
                .kendoComboBox({
                    placeholder: "--Select LOB--",
                    autoBind: true,
                    dataSource: $scope.LOBDropDatasouce,
                    dataTextField: "LineofBusinessDesc",
                    dataValueField: "LineofBusinessCode"
                });
            $('<span class="k-invalid-msg" data-for="cmbLOB"></span>').appendTo(container);
        }


        //Load LOB dropdown while adding 
        function DivOfcDropDownEditor(container, options) {
            $scope.dataSourceOfc = new kendo.data.DataSource({
                type: "json",
                transport: {
                    read: function (options) {
                        $.ajax({
                            url: getDivisionOfficeAPI,
                            data: {
                                Envid: _envid,
                                DivisionId: $scope.SelectedDivId,
                                Empid: localStorageService.get("userProfileData").EmployeeId
                            },
                            dataType: "json",
                            success: function (result) {
                                result.unshift({ "Office": "All", "OfficeID": 0 });
                                options.success(result)
                            },
                            error: function (result) {
                                options.error(result);
                            }
                        });
                    }
                }

            });
            
            var DivisionCtrl = $('#CmbCompany').data("kendoComboBox");
            DivisionCtrl.bind('change', $scope.DivisionCtrlComboBoxOnchange);

            $('<input id="cmbDivOfc" name="cmbDivOfc" data-text-field="Office" data-value-field="OfficeID" required data-required-msg="Please Select a Division Office" data-bind="value:' + options.field + '"/>')
                .appendTo(container)
                .kendoComboBox({
                    placeholder: "--Select Office--",
                    autoBind: true,
                    dataSource: $scope.dataSourceOfc,
                    dataTextField: "Office",
                    dataValueField: "OfficeID"
                });
            $('<span class="k-invalid-msg" data-for="cmbDivOfc"></span>').appendTo(container);
        }

        $scope.DivisionCtrlComboBoxOnchange = function (e) {
            $scope.SelectedDivId = e.sender.value();
            $('#cmbDivOfc').data("kendoComboBox").dataSource.read();

        };
        
        //Edit letter with flag Delete(D) and Update(U)
        function EditAssgnLetterVariation(options, flag) {
            var LetterTypeId = 0;
            if (flag == "I") {
                LetterTypeId = $('#LetterType').data("kendoDropDownList").value();
            }
            else {
                LetterTypeId = options.LetterTypeId;
            }

            if (options.LineofBusinessCode == "" && LetterTypeId != 0)
                options.LineofBusinessCode = "All";
            
            if (LetterTypeId == "" && LetterTypeId != 0)
                options.DivisionId = 0;
            $.ajax({
                url: EditAssgnLetterVariationAPI,
                dataType: "json",
                data: {
                    Envid: _envid,
                    letterTypeDivLobId: options.LetterTypeLobId,
                    letterTypeId: LetterTypeId,
                    lobCd: options.LineofBusinessCode,
                    divId: options.DivisionId,
                    sflag: flag,
                    AttorneyType: "0",  //options.AttorneyType,
                    SubEditable: options.SubEditable,
                    divOfficeId: options.DivOffice
                },
                async: false,
                cache: false,
                success: function (result) {

                    if (result === "false") {
                        showLssNotification("", $scope.Labels.recordexistforLetter, 'warning');
                    }
                    else {
                        var grid = $("#AssignLettersListGrid").data("kendoGrid");
                        grid.dataSource.read();
                    }
                },
                error: function (result) {

                }
            });
        }

        $scope.viewPara = function (LetterTypeLobId) {

            commonLssService.LetterPanelId = 'ViewPara';
            commonLssService.setLetterFormatState({ LetterTypeLobId: LetterTypeLobId, _envid: _envid });
        }
    }

})();
