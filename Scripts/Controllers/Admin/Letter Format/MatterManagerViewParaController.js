(function () {
    'use strict';
    lssMvcApp.controllerProvider.register('MatterManagerViewParaCtrl', MatterManagerViewParaCtrl);
    MatterManagerViewParaCtrl.$inject = ['$scope', 'commonLssService'];
    function MatterManagerViewParaCtrl($scope, commonLssService) {
        updateTokens();
       
        commonLssService.setTitle("Matter Manager View");

        $scope.Labels = commonLssService.getCurrentLabels();
        $scope.ParaListGridOptions = jQuery.extend({}, commonLssService.lssGridConfig('LSS Para Grid Export', 'ParaListGrid'));
        console.log(commonLssService.getLetterFormatState().LetterTypeLobId);

        var LetterTypeLobId = commonLssService.getLetterFormatState().LetterTypeLobId;
        var _envid = commonLssService.getLetterFormatState()._envid;
        var preventAction = false;

        function EditAssignLetterVerbiage(option) {
            $.ajax({
                url: EditMatterManagerAssgnLetterAPI,
                dataType: "json",
                data: {
                    Envid: _envid,
                    LetterTypeDivLobId: LetterTypeLobId,
                    oldParaNo: $scope.Oldpara,
                    ParaNo: option.ParagraphNo,
                    verbiage: option.Verbiage,
                    sflag: $scope.flag

                },
                async: false,
                cache: false,
                success: function (result) {

                    if (result === "false") {
                        bootbox.alert({ message: $scope.Labels.recordexistforpara, title: $scope.Labels.MsgTitle });
                    }
                    else {
                        var grid = $("#ParaListGrid").data("kendoGrid");
                        grid.dataSource.read();
                    }

                },
                error: function (result) {
                    alert(result);
                }
            });
        }

        $scope.LoadParaGrid = new kendo.data.DataSource({
            type: "json",
            transport: {
                read: function (options) {
                    $.ajax({
                        url: getAssignLetterVerbiageAPI,
                        dataType: "json",
                        data: {
                            Envid: commonLssService.getLetterFormatState()._envid,
                            LetterTypeDivLobId: commonLssService.getLetterFormatState().LetterTypeLobId,
                        },
                        async: true,
                        cache: false,
                        success: function (result) {
                            options.success(result);
                        },
                        error: function (result) {
                            alert(result);
                        }
                    });
                },
                update: function (options) {
                    preventAction = false;
                    if (options.data.ParagraphNo == "")
                        options.data.Verbiage = "";
                    EditAssignLetterVerbiage(options.data);
                },
                create: function (options) {
                    preventAction = false;
                    if (options.data.ParagraphNo == "")
                        options.data.Verbiage = "";
                    EditAssignLetterVerbiage(options.data);
                },

                parameterMap: function (options, operation) {
                    if (operation !== "read" && options.models) {
                        return {
                            models: kendo.stringify(options.models)
                        };
                    }
                }


            }, requestEnd: function (e) {



            },
            
            pageSize: $scope.ParaListGridOptions.pageable.pageSize,
            schema: {
                model: {
                    id: "Id",
                    fields: {
                        Id: {
                            nullable: false
                        },
                        ParagraphNo: {
                            type: "string",
                            nullable: false
                        },
                        Verbiage: {
                            type: "string",
                            nullable: false,
                            editable: true
                        }
                    }
                }
            },
            requestStart: function (e) { //prevent grid navigation

                if (preventAction) {
                 e.preventDefault();
                }
            }
        });

        $scope.ParaListGridOptions.dataSource = $scope.LoadParaGrid;

        $scope.ParaListGridOptions.columns = [{
            field: "ParagraphNo", title: $scope.Labels.para, minScreenWidth: mobileWidth, width: '10%', type: "number", editor: ParagraphEditor
        },
                                              {
                                                  field: "Verbiage", title: $scope.Labels.Verbiage, minScreenWidth: mobileWidth, width: '80%'
                                              },
                                             {
                                                 command: [{ name: "edit", text: { edit: " ", cancel: " ", update: " " } },
                                                    {
                                                        name: "Delete", text: "", imageClass: "k-icon k-delete",
                                                        click: function (e) {  //add a click event listener on the delete button
                                                            e.preventDefault(); //prevent page scroll reset
                                                            event.stopPropagation();
                                                            var selectedrow = $(e.currentTarget).closest("td").closest("tr");
                                                            var dataItem = $('#ParaListGrid').data('kendoGrid').dataItem(selectedrow);
                                                            bootbox.dialog({
                                                                message: $scope.Labels.DeleteConfirmaation,
                                                                title: $scope.Labels.MsgTitle,
                                                                buttons: {
                                                                    Yes: {
                                                                        label: "Yes",
                                                                        callback: function () {
                                                                            $scope.Oldpara = 0;
                                                                            $scope.flag = "D"
                                                                            EditAssignLetterVerbiage(dataItem);
                                                                        }
                                                                    },
                                                                    NO: {
                                                                        label: "No",
                                                                        callback: function () {
                                                                        }
                                                                    }
                                                                }

                                                            });
                                                        }
                                                    }
                                                 ]
                                                 ,width: '20%'
                                             }],
        $scope.ParaListGridOptions.autoBind = true;
        $scope.ParaListGridOptions.editable = {
            mode: 'inline',
            confirmation: false
        };
        $scope.ParaListGridOptions.groupable = true;
        $scope.ParaListGridOptions.toolbar = [{ name: "create", text: "", imageClass: "fa fa-plus-circle fa-2x fade1" }];
        $scope.ParaListGridOptions.edit = function (e) {
            preventAction = true;
            if (e.model.ParagraphNo == "" && e.model.Verbiage == "")
                $scope.flag = "I"
            else
                $scope.flag = "U"
            if (e.model.ParagraphNo == "")
                $scope.Oldpara = 0;
            else
                $scope.Oldpara = e.model.ParagraphNo;
          
            e.container.parent().find('.k-window-title').text(e.model.isNew() ? "Add" : "Edit")
                $('#ParaListGrid').delegate('tr:last .k-invalid', 'focusout', function () {
                e.container.closest(".k-grid-content").css("padding-bottom", "27px");
            });
        }

        $scope.ParaListGridOptions.saveChanges = function () {
            preventAction = false;
        };
        $scope.ParaListGridOptions.cancel = function () {
           preventAction = false;
        };


        function ParagraphEditor(container, options) {
            $('<input type ="number" class="k-input k-textbox" required  style="width: 80%;"data-text-field="0" min="1" data-required-msg="Please Enter Para" data-value-field="ParagraphNo" data-bind="value:' + options.field + '"/>')
              .appendTo(container)
        }

        $scope.ParaListGridOptions.dataBound = function (e) {
            
            preventAction = false;
            commonLssService.CheckGrid('LSS Para Grid Export', 'ParaListGrid');
          


        }
        //return to matter manager
        $scope.returnMatterManagement = function () {
           
            commonLssService.LetterPanelId = 'MatterManagerAssignmentLetter';
            commonLssService.setLetterFormatState({});

        }


        $scope.addeditelement = function () {
           
            commonLssService.LetterPanelId = 'assignmentLetterElement';
            commonLssService.setLetterFormatState({ LetterTypeLobId: LetterTypeLobId, _envid: _envid });

        }

    }
})();